import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import {createHash} from 'node:crypto';
import { readProfileData } from '../server/profile.js';
import { prepareFlow,defaultContext } from '../src/dialogue/personalization.js';
import { createProgress } from '../src/experience/progress.js';
import { createInteractionRecorder } from '../src/experience/tracking.js';
import { trackingGraph,trackingGraphForRevision } from '../server/tracking.js';
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};};
test('wishes node preserves legacy snapshots and checkpoints for six flows',async()=>{
 const baseline=JSON.parse(await readFile(new URL('./fixtures/v4-graph-baseline.json',import.meta.url),'utf8'));
 for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
  const template=readProfileData(`dialogues/${kind}.vi.json`,profile),context={...defaultContext(profile),dialogueType:kind},flow=prepareFlow(template,context);
  const previous=baseline[`${profile}/${kind}`];
  assert.equal(flow.compatibleContentRevisions[0],previous.revision+':'+kind);
  for(const revision of flow.legacyToolbarRevisions)assert.equal(createHash('sha256').update(JSON.stringify(trackingGraphForRevision(flow,readProfileData('response-bank.vi.json',profile).banks,revision))).digest('hex'),previous.graphSha256);
  const graph=trackingGraph(flow,readProfileData('response-bank.vi.json',profile).banks);
  assert.ok(graph.edges.some(e=>e.from==='post_toolbar_parking'&&e.to==='post_toolbar_wishes'));
  assert.ok(graph.edges.some(e=>e.from==='post_toolbar_wishes'&&e.to===flow.completionNodeId));
  assert.ok(!graph.edges.some(e=>e.from==='post_toolbar_parking'&&e.to===flow.completionNodeId));
  const store=memory(),key=`graduation:v3:${profile}:default`;
  for(const [id,phase,opened,completed] of [[flow.startNodeId,'pre_dialogue',false,false],[flow.postInvitationStartNodeId,'post_dialogue',true,false],[flow.completionNodeId,'completed',true,true]]){
   store.setItem(key,JSON.stringify({version:3,profileId:profile,recipientKey:'default',flowRevision:flow.compatibleContentRevisions[0],currentNodeId:id,phase,invitationOpened:opened,experienceCompleted:completed,lastPostChoice:'yes',routingHistory:['invite_yes']}));
   const progress=createProgress(flow,profile,store);assert.equal(progress.get().currentNodeId,id);assert.equal(progress.toolbarVisible(),opened);assert.equal(progress.canSkip(),completed);
  }
  assert.match(template.nodes.find(n=>n.id==='post_toolbar_intro').text,/4 nút/);
  assert.ok(!template.nodes.find(n=>n.id==='post_toolbar_parking').text.includes('Nút Lời chúc'));
  assert.match(template.nodes.find(n=>n.id==='post_toolbar_wishes').text,/Nút Lời chúc/);
 }
});
test('old revision queued starts and issued-token batches drain with original revision and IDs',async()=>{
 for(const issued of [false,true]){
  const profile='huy',context={...defaultContext(profile),trackingEnabled:true},flow=prepareFlow(readProfileData('dialogues/friend.vi.json',profile),context),store=memory(),revision=flow.compatibleContentRevisions[0],key=`graduation:events:huy:default:${revision}`,eventId=crypto.randomUUID();
  store.setItem(key,JSON.stringify([{session:issued?{sessionId:'old-session',token:'old-token'}:null,created:Date.now(),startId:crypto.randomUUID(),startToken:'a'.repeat(43),sequence:1,initialNodeId:flow.startNodeId,currentNodeId:flow.startNodeId,queue:[{eventId,sequence:1,type:'node_view',fromNodeId:flow.startNodeId,nodeId:flow.startNodeId,details:{sourceNodeId:flow.startNodeId}}]}]));
  const calls=[],recorder=createInteractionRecorder({context,flow,banks:readProfileData('response-bank.vi.json',profile).banks,initialNodeId:flow.startNodeId,storage:store,request:async(_,options)=>{const body=JSON.parse(options.body);calls.push(body);return Response.json(body.action==='start'?{sessionId:'created',token:'token'}:{});}});
  recorder.activate();for(let i=0;i<100&&JSON.parse(store.getItem(key)).length;i++)await new Promise(r=>setTimeout(r,2));recorder.stop();
  assert.equal(JSON.parse(store.getItem(key)).length,0);
  assert.ok(calls.some(c=>c.events?.[0].eventId===eventId));
  if(!issued)assert.equal(calls[0].flowRevision,revision);
 }
});
test('V4 importer applies toolbar extension and canonical stays consistent',async()=>{
 const result=execFileSync('python',['-B','-X','utf8','-c',`import importlib.util
spec=importlib.util.spec_from_file_location('m','scripts/import-dialogue-workbook.py');m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
import hashlib,json
p=m.ROOT/'outputs/dialogue-tree-v2/cay-hoi-thoai-v2-ver4.0.xlsm'
if p.exists():
 checksum=hashlib.sha256(p.read_bytes()).hexdigest();sheets=m.read_sheets(p)
 structure=json.loads((m.ROOT/'scripts/data/dialogue-structure.json').read_text(encoding='utf8'))
 for profile in ('huy','lina'):
  for kind in m.KINDS:
   flow,_=m.compile_flow(sheets[kind],kind,profile,checksum,structure)
   current=json.loads((m.ROOT/f'profiles/{profile}/dialogues/{kind}.vi.json').read_text(encoding='utf8'))
   assert flow==current,(profile,kind)
   assert len(sheets[kind]['A70'].split('↓'))==5
`],{encoding:'utf8'});assert.equal(result,'');
 for(const profile of ['huy','lina']){const c=JSON.parse(await readFile(`profiles/${profile}/conversation.vi.json`));assert.match(c.nodes.find(n=>n.id==='post_toolbar_wishes').text,/Nút Lời chúc/);}
});
