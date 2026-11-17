import { normalizeMessage } from '../dialogue/input.js';
import {invitationShortcutEdges} from '../dialogue/invitation-navigation.js';
// Tracking never changes navigation. Submitted text stays queued only until ack.
export function createInteractionRecorder({context,flow,banks,initialNodeId,storage,request=fetch}) {
 const enabled=context.trackingEnabled===true;
 const anonymous=context.recipientKey==='default';
 const visitorScope=anonymous&&context.visitorSessionKey?`:${context.visitorSessionKey}`:'';
 const key=`graduation:events:${context.profileId}:${context.recipientKey}${visitorScope}:${flow.contentRevision}`;
 const fresh=nodeId=>({flowRevision:flow.contentRevision,storageKey:key,session:null,queue:[],sequence:0,created:Date.now(),initialNodeId:nodeId,currentNodeId:nodeId,...(anonymous?{startId:crypto.randomUUID(),startToken:btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32)))).replaceAll('+','-').replaceAll('/','_').replaceAll('=','')}:{})});
 let visits=[],current=initialNodeId,busy=false,active=false,stopped=false,retry=0,timer,lastView;
 const revisions=[...(flow.compatibleContentRevisions||[]),flow.contentRevision];
 const storageKeys=revisions.map(revision=>`graduation:events:${context.profileId}:${context.recipientKey}${visitorScope}:${revision}`);
 for(const [i,storageKey] of storageKeys.entries())try {
  const saved=JSON.parse(storage?.getItem(storageKey));
  if(Array.isArray(saved)&&saved.length<=10)visits.push(...saved.filter(v=>Date.now()-v.created<86400000&&Array.isArray(v.queue)&&v.queue.length<=200).map(v=>({...v,storageKey,flowRevision:revisions[i]})));
 } catch { /* Storage may be blocked. */ }
 if(!visits.length||visits.at(-1).flowRevision!==flow.contentRevision||visits.at(-1).currentNodeId!==initialNodeId)visits.push(fresh(initialNodeId));
 let state=visits.at(-1);
 const persist=()=>{try{for(const storageKey of storageKeys)storage?.setItem(storageKey,JSON.stringify(visits.filter(v=>v.storageKey===storageKey)));}catch{/* Memory is enough for the current page. */}};
 const edges=[];
 for(const node of flow.nodes) {
  if(node.next) edges.push({from:node.id,to:node.next});
  for(const option of node.options||[]) {
   edges.push({from:node.id,to:option.next,optionId:option.id});
   const bank=Object.values(banks).find(b=>b.inputNodeId===option.next);
   if(bank)for(const to of new Set([...bank.allowedResponseNodeIds,bank.fallbackNodeId]))edges.push({from:node.id,to,optionId:option.id});
  }
  const bank=Object.values(banks).find(b=>b.responseNextOverrides?.[node.id]);
  if(bank) {for(let i=edges.length-1;i>=0;i--)if(edges[i].from===node.id&&!edges[i].optionId)edges.splice(i,1);edges.push({from:node.id,to:bank.responseNextOverrides[node.id]});}
 }
 edges.push(...invitationShortcutEdges(flow));
 async function flush() {
  if(!enabled||!active||busy||stopped)return;
  clearTimeout(timer);timer=undefined;
  busy=true;
  try {
   for(const visit of [...visits]) {
    if(!visit.session) {
     persist();
     const response=await request('/api/interaction',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'start',code:context.recipientKey,flowRevision:visit.flowRevision,initialNodeId:visit.initialNodeId,...(anonymous?{startId:visit.startId,startToken:visit.startToken,...(context.viewerRelation?{viewerName:context.viewerName,viewerRelation:context.viewerRelation}:{})}:{})}),signal:AbortSignal.timeout(8000)});
     if([400,403,409].includes(response.status)){stopped=true;return;}if(!response.ok)throw Error('retry');
     visit.session=await response.json();persist();
    }
    while(visit.queue.length&&!stopped) {
     const batch=visit.queue.slice(0,25);
     const response=await request('/api/interaction',{method:'POST',headers:{'Content-Type':'application/json','X-Visit-Token':visit.session.token},body:JSON.stringify({action:anonymous?'anonymous-events':'events',sessionId:visit.session.sessionId,events:batch}),signal:AbortSignal.timeout(8000),keepalive:true});
     if([400,403,409].includes(response.status)){stopped=true;return;}if(!response.ok)throw Error('retry');
     visit.queue.splice(0,batch.length);persist();
    }
    if(visit!==state&&!visit.queue.length){visits=visits.filter(v=>v!==visit);persist();}
   }
   retry=0;
  }catch {clearTimeout(timer);timer=setTimeout(flush,Math.min(30000,1000*2**Math.min(retry++,5)));}
  finally {busy=false;if(!stopped&&visits.some(v=>!v.session||v.queue.length)&&!timer)queueMicrotask(flush);}
 }
 function enqueue(type,nodeId,optionId,extra={}) {
  if(!enabled||stopped)return;
  if(state.queue.length>=200){stopped=true;return;}
  const eventId=crypto.randomUUID();state.queue.push({eventId,sequence:++state.sequence,type,fromNodeId:current,nodeId,...(optionId?{optionId}:{}),...extra});state.currentNodeId=nodeId;persist();void flush();return eventId;
 }
 return {
  enabled,activate(){if(!enabled)return;active=true;void flush();},
  observe(nodeId){if(nodeId===current)return;lastView=undefined;const edge=edges.find(e=>e.from===current&&e.to===nodeId);if(!edge){stopped=true;return;}enqueue('transition',nodeId,edge.optionId);current=nodeId;},
  view(sourceNodeId){if(!sourceNodeId||lastView===sourceNodeId)return;lastView=sourceNodeId;enqueue('node_view',current,undefined,{details:{sourceNodeId}});},
  inputResult(inputEventId,result){if(inputEventId)enqueue('input_result',current,undefined,{details:{inputEventId,...result}});},
  customInput(inputNodeId,value){
   const inputText=normalizeMessage(value);
   const allowed=edges.some(edge=>edge.from===current&&edge.to===inputNodeId&&edge.optionId==='custom')
    ||(current===inputNodeId&&Object.values(banks).some(bank=>bank.inputNodeId===inputNodeId));
   if(inputText&&allowed)return enqueue('custom_input',current,undefined,{inputNodeId,inputText});
  },
  quickView(){enqueue('quick_view',current);},
  // Replay begins a new visit. Old queues remain scoped to their original session.
  replay(){if(!enabled)return;if(visits.length>=10){stopped=true;return;}lastView=undefined;state=fresh(flow.startNodeId);visits.push(state);current=flow.startNodeId;stopped=false;persist();void flush();},
  stop(){stopped=true;clearTimeout(timer);},
 };
}
