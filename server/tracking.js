import { randomBytes, createHash, randomUUID } from 'node:crypto';
import { readProfileData } from './profile.js';
import { prepareFlow, defaultContext, defaultVisitorContext, defaultVisitorRelations, normalizeDefaultVisitorName } from '../src/dialogue/personalization.js';
import { supabaseClient, result, databaseConfig } from './supabase.js';
import { recipientContext } from './recipients.js';
import { fail } from './http.js';
import {invitationShortcutEdges} from '../src/dialogue/invitation-navigation.js';

export const hashVisitToken=token=>createHash('sha256').update(token).digest('hex');
export function trackingGraphForRevision(flow,banks,revision){
 if(!(flow.legacyToolbarRevisions||[]).includes(revision))return trackingGraph(flow,banks);
 const legacy=structuredClone(flow);
 legacy.nodes=legacy.nodes.filter(n=>n.id!=='post_toolbar_wishes');
 legacy.nodes.find(n=>n.id==='post_toolbar_parking').next=legacy.completionNodeId;
 return trackingGraph(legacy,banks);
}
export function trackingGraph(flow,banks) {
 const edges=[...invitationShortcutEdges(flow)];
 for(const node of flow.nodes) {
  if(node.next) edges.push({from:node.id,to:node.next});
  for(const option of node.options||[]) {
   edges.push({from:node.id,to:option.next,optionId:option.id});
   const bank=Object.values(banks).find(b=>b.inputNodeId===option.next);
   // Inline custom input never renders its input node; preserve its known bank.
   if(bank) for(const response of new Set([...bank.allowedResponseNodeIds,bank.fallbackNodeId])) edges.push({from:node.id,to:response,optionId:option.id});
  }
  const bank=Object.values(banks).find(b=>b.allowedResponseNodeIds.includes(node.id)||b.fallbackNodeId===node.id);
  if(bank?.responseNextOverrides?.[node.id]) {
   for(let i=edges.length-1;i>=0;i--) if(edges[i].from===node.id&&!edges[i].optionId) edges.splice(i,1);
   edges.push({from:node.id,to:bank.responseNextOverrides[node.id]});
  }
 }
 return {inputResponses:Object.fromEntries(Object.values(banks).map(b=>[b.inputNodeId,[...new Set([...b.allowedResponseNodeIds,b.fallbackNodeId])]])),nodeSources:Object.fromEntries(flow.nodes.map(n=>[n.id,[...new Set([n.sourceNodeId,...(n.variants||[]).map(v=>v.id)].filter(Boolean))]])),edges,inputNodeIds:Object.values(banks).map(bank=>bank.inputNodeId),startNodeId:flow.startNodeId,invitationNodeId:flow.invitationNodeId,completionNodeId:flow.completionNodeId,attendanceNodeId:flow.nodes.find(n=>n.sceneId==='post_invitation_rsvp').id};
}
export async function startVisit(body,profile,db=supabaseClient()) {
 if(body.code==='default') return startAnonymousVisit(body,profile,db);
 const context=await recipientContext(`?to=${encodeURIComponent(body.code||'')}`,profile,db);
 if(context.recipientKey==='default'||!context.trackingEnabled) fail(403,'Tracking is unavailable');
 const flow=prepareFlow(readProfileData(`dialogues/${context.dialogueType}.vi.json`,profile),context);
 if(![flow.contentRevision,...(flow.compatibleContentRevisions||[])].includes(body.flowRevision)) fail(409,'Content changed; reload before recording');
 const graph=trackingGraphForRevision(flow,readProfileData('response-bank.vi.json',profile).banks,body.flowRevision);
 if(!Object.hasOwn(graph.nodeSources,body.initialNodeId)) fail(400,'Unknown initial node');
 const recipient=await result(db.from('recipients').select('id').eq('profile_id',profile).eq('code',context.recipientKey).eq('active',true).single());
 const token=randomBytes(32).toString('base64url'),sessionId=randomUUID();
 await result(db.from('visit_sessions').insert({id:sessionId,profile_id:profile,recipient_id:recipient.id,token_hash:hashVisitToken(token),flow_revision:body.flowRevision,graph_snapshot:graph,current_node_id:body.initialNodeId,started_from_beginning:body.initialNodeId===flow.startNodeId}));
 // Session creation records activity even when the reader stops at the first node.
 await result(db.from('recipient_progress').upsert({profile_id:profile,recipient_id:recipient.id},{onConflict:'profile_id,recipient_id',ignoreDuplicates:true}));
 return {sessionId,token,lastSequence:0,currentNodeId:body.initialNodeId};
}

async function startAnonymousVisit(body,profile,db) {
 if(!databaseConfig().tracking) fail(403,'Tracking is unavailable');
 if(typeof body.startId!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(body.startId)||typeof body.startToken!=='string'||!/^[\w-]{43}$/.test(body.startToken)) fail(400,'Invalid anonymous visit');
 const hasVisitorData=body.viewerName!==undefined||body.viewerRelation!==undefined;
 let context=defaultContext(profile),viewerName=null,viewerRelation=null;
 if(hasVisitorData) {
  if(!defaultVisitorRelations.includes(body.viewerRelation))fail(400,'Invalid visitor relationship');
  try{viewerName=normalizeDefaultVisitorName(body.viewerName);}catch{fail(400,'Invalid visitor name');}
  if(!viewerName)fail(400,'Visitor name is required');
  viewerRelation=body.viewerRelation;
  context=defaultVisitorContext(profile,{name:viewerName,relation:viewerRelation});
 }
 const flow=prepareFlow(readProfileData(`dialogues/${context.dialogueType}.vi.json`,profile),context);
 if(![flow.contentRevision,...(flow.compatibleContentRevisions||[])].includes(body.flowRevision)) fail(409,'Content changed; reload before recording');
 const graph=trackingGraphForRevision(flow,readProfileData('response-bank.vi.json',profile).banks,body.flowRevision);
 if(!Object.hasOwn(graph.nodeSources,body.initialNodeId)) fail(400,'Unknown initial node');
 const hash=hashVisitToken(body.startToken);
 await result(db.from('anonymous_sessions').upsert({id:body.startId,profile_id:profile,token_hash:hash,flow_revision:body.flowRevision,graph_snapshot:graph,current_node_id:body.initialNodeId,started_from_beginning:body.initialNodeId===flow.startNodeId,viewer_name:viewerName,viewer_relation:viewerRelation},{onConflict:'id',ignoreDuplicates:true}));
 const session=await result(db.from('anonymous_sessions').select('id,token_hash,flow_revision,expires_at,viewer_name,viewer_relation').eq('id',body.startId).eq('profile_id',profile).single());
 if(session.token_hash!==hash||session.flow_revision!==body.flowRevision||Date.parse(session.expires_at)<Date.now()) fail(403,'Invalid anonymous visit');
 if(session.viewer_name!==viewerName||session.viewer_relation!==viewerRelation)fail(409,'Anonymous visit metadata conflict');
 return {sessionId:body.startId,token:body.startToken};
}
