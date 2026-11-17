import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfileData } from '../server/profile.js';
import { prepareFlow, defaultContext, defaultVisitorContext } from '../src/dialogue/personalization.js';
import { createInteractionRecorder } from '../src/experience/tracking.js';
import { startVisit, trackingGraph } from '../server/tracking.js';
import { importDiff, signPlan, verifyPlan } from '../server/recipient-import.js';
import { exportCsv } from '../src/admin/csv.js';
import adminHandler from '../api/admin.js';
import interactionHandler from '../api/interaction.js';

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const fixture=()=>{const context={...defaultContext('huy'),recipientKey:'anonymous-fixture',trackingEnabled:true};return {context,flow:prepareFlow(readProfileData('dialogues/friend.vi.json','huy'),context),banks:readProfileData('response-bank.vi.json','huy').banks};};
test('every current profile/variant option, next and custom bank response is recorded against its server snapshot',()=>{
 for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
  const context={...defaultContext(profile),dialogueType:kind,trackingEnabled:true};
  const flow=prepareFlow(readProfileData(`dialogues/${kind}.vi.json`,profile),context),{banks}=readProfileData('response-bank.vi.json',profile),graph=trackingGraph(flow,banks);
  const capture=(from,run)=>{
   let saved;const recorder=createInteractionRecorder({context,flow,banks,initialNodeId:from,storage:{setItem(k,v){saved=JSON.parse(v);}},request(){assert.fail('inactive recorder must only queue');}});
   run(recorder);recorder.stop();return saved?.at(-1).queue||[];
  };
  for(const node of flow.nodes){
   const transitions=[...(node.next?[{to:node.next}]:[]),...(node.options||[]).filter(o=>!Object.values(banks).some(b=>b.inputNodeId===o.next)).map(o=>({to:o.next,optionId:o.id}))];
   for(const expected of transitions){
    const events=capture(node.id,r=>r.observe(expected.to));assert.equal(events.length,1,`${profile}/${kind}/${node.id}->${expected.to}`);
    assert.equal(events[0].optionId,expected.optionId);assert.ok(graph.edges.some(e=>e.from===node.id&&e.to===expected.to&&e.optionId===expected.optionId));
   }
   for(const option of node.options||[]){
    const bank=Object.values(banks).find(b=>b.inputNodeId===option.next);if(!bank)continue;
    for(const response of new Set([...bank.allowedResponseNodeIds,bank.fallbackNodeId])){
     const events=capture(node.id,r=>{r.customInput(bank.inputNodeId,'audit fixture');r.observe(response);});assert.equal(events.length,2);
     assert.equal(events[0].type,'custom_input');assert.equal(events[0].inputNodeId,bank.inputNodeId);assert.equal(events[1].optionId,option.id);
     assert.ok(graph.edges.some(e=>e.from===node.id&&e.to===response&&e.optionId===option.id));
    }
   }
  }
 }
});
test('submitted text is queued immediately, retries unchanged, clears after ack and never changes the node',async()=>{
 const f=fixture(),store=new Map(),calls=[];let attempts=0;
 const recorder=createInteractionRecorder({...f,initialNodeId:'greeting',storage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},request:async(url,args)=>{
  const body=JSON.parse(args.body);if(body.action==='start')return {ok:true,status:200,json:async()=>({sessionId:'visit',token:'token'})};
  calls.push(body);if(attempts++===0)throw Error('lost acknowledgement');return {ok:true,status:200,json:async()=>({})};
 }});
 recorder.activate();recorder.customInput('wrong','ignored');recorder.customInput('greet_input','x'.repeat(201));recorder.customInput('greet_input','  <img src=x onerror=alert(1)>  ');
 assert.ok([...store.values()].some(v=>v.includes('onerror')));
 await pause(1150);assert.equal(calls.length,2);assert.deepEqual(calls[0].events,calls[1].events);
 assert.equal(calls[0].events[0].inputText,'<img src=x onerror=alert(1)>');assert.equal(calls[0].events[0].nodeId,'greeting');assert.equal(calls[0].events[0].type,'custom_input');
 assert.ok([...store.values()].every(v=>!v.includes('onerror')));recorder.observe('greet_custom_fallback');await pause(20);assert.equal(calls.at(-1).events[0].fromNodeId,'greeting');recorder.stop();
 const disabled=createInteractionRecorder({...f,context:defaultContext('huy'),initialNodeId:'greeting',storage:{setItem(){assert.fail('disabled persisted text');}}});disabled.customInput('greet_input','private');disabled.stop();
});
test('recorder drains an in-flight visit before replay without mixing queues or tokens',async()=>{
 const options=fixture(),store=new Map(),calls=[];let unlock;
 const pending=new Promise(resolve=>{unlock=resolve;});let starts=0,first=true;
 const request=async(url,args)=>{const body=JSON.parse(args.body);calls.push(body);if(body.action==='start')return {ok:true,status:200,json:async()=>({sessionId:`session-${++starts}`,token:`token-${starts}`})};if(first){first=false;await pending;}return {ok:true,status:200,json:async()=>({})};};
 const recorder=createInteractionRecorder({...options,initialNodeId:options.flow.startNodeId,storage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},request});
 recorder.activate();recorder.observe('greet_friendly');await pause(10);recorder.observe('grad_news');recorder.replay();recorder.observe('greet_friendly');unlock();await pause(30);
 const batches=calls.filter(c=>c.action==='events');assert.ok(batches.length>=3);assert.equal(starts,2);
 assert.equal(batches[0].sessionId,'session-1');assert.equal(batches[1].sessionId,'session-1');assert.equal(batches.at(-1).sessionId,'session-2');
 assert.equal(batches.at(-1).events[0].sequence,1);assert.equal(batches[1].events[0].fromNodeId,'greet_friendly');
 assert.ok([...store.values()].every(v=>!v.includes('recipientSelf')&&!v.includes('tokens')&&!v.includes('name')));recorder.stop();
});
test('disabled tracking does not create sessions and snapshots include validated custom overrides',()=>{
 const f=fixture(),recorder=createInteractionRecorder({...f,context:defaultContext('huy'),initialNodeId:'greeting',request:()=>{throw Error('Unexpected request');}});
 recorder.activate();recorder.observe('greet_friendly');recorder.replay();assert.equal(recorder.enabled,false);
 const graph=trackingGraph(f.flow,f.banks);assert.ok(graph.edges.some(e=>e.from==='greeting'&&e.optionId==='custom'&&e.to==='greet_custom_fallback'));
 assert.deepEqual(graph.edges.filter(e=>e.from==='grad_custom_question'&&!e.optionId),[{from:'grad_custom_question',to:'invite_intro_2'}]);
 assert.ok(graph.edges.some(e=>e.from==='greeting'&&e.to===f.flow.invitationNodeId&&e.optionId==='invitation_shortcut'));
 assert.ok(!graph.edges.some(e=>e.from===f.flow.postInvitationStartNodeId&&e.optionId==='invitation_shortcut'));
});

test('anonymous recorder keeps start credentials across retry/reload and separates replay visits',async()=>{
 const f=fixture(),store=new Map(),calls=[];let first=true;
 const context={...defaultContext('huy'),trackingEnabled:true};
 const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
 const request=async(url,args)=>{const body=JSON.parse(args.body);calls.push(body);if(body.action==='start'){if(first){first=false;throw Error('ack lost');}return {ok:true,status:200,json:async()=>({sessionId:body.startId,token:body.startToken})};}return {ok:true,status:200,json:async()=>({})};};
 const initial=createInteractionRecorder({...f,context,storage,initialNodeId:'greeting',request});initial.activate();await pause(20);initial.stop();
 const restored=createInteractionRecorder({...f,context,storage,initialNodeId:'greeting',request});restored.activate();restored.observe('greet_friendly');await pause(30);
 const starts=calls.filter(c=>c.action==='start');assert.equal(starts.length,2);assert.equal(starts[0].startId,starts[1].startId);assert.equal(starts[0].startToken,starts[1].startToken);
 assert.ok(calls.some(c=>c.action==='anonymous-events'));assert.equal(starts[0].code,'default');
 restored.replay();await pause(30);assert.notEqual(calls.filter(c=>c.action==='start').at(-1).startId,starts[0].startId);restored.stop();
 assert.ok(calls.every(c=>!('name' in c)&&!('ip' in c)&&!('message' in c)));
});
test('default visitor identity travels with anonymous start without entering event payloads',async()=>{
 const context={...defaultVisitorContext('huy',{name:'QA Visitor',relation:'em',visitorSessionKey:'11111111-1111-4111-8111-111111111111'}),trackingEnabled:true};
 const flow=prepareFlow(readProfileData('dialogues/junior.vi.json','huy'),context),calls=[];
 const recorder=createInteractionRecorder({context,flow,banks:readProfileData('response-bank.vi.json','huy').banks,initialNodeId:flow.startNodeId,storage:null,request:async(_,args)=>{const body=JSON.parse(args.body);calls.push(body);return {ok:true,status:200,json:async()=>body.action==='start'?{sessionId:'visit',token:'token'}:{}};}});
 recorder.activate();await pause(20);recorder.stop();
 const start=calls.find(body=>body.action==='start');assert.equal(start.viewerName,'QA Visitor');assert.equal(start.viewerRelation,'em');assert.equal(start.code,'default');
 assert.ok(calls.filter(body=>body.events).every(body=>body.events.every(event=>!Object.hasOwn(event,'viewerName')&&!Object.hasOwn(event,'viewerRelation'))));
});
test('anonymous start rejects missing names and relationships before database access',async()=>{
 const previous=process.env.INVITATION_TRACKING_ENABLED;process.env.INVITATION_TRACKING_ENABLED='true';
 const base={code:'default',startId:'11111111-1111-4111-8111-111111111111',startToken:'a'.repeat(43),flowRevision:'rev',initialNodeId:'greeting'};
 try{
  for(const metadata of [{viewerName:'',viewerRelation:'ban'},{viewerName:'   ',viewerRelation:'em'},{viewerName:'QA',viewerRelation:'teacher'},{viewerName:'QA'}])
   await assert.rejects(startVisit({...base,...metadata},'huy',{}),error=>error.status===400);
 }finally{if(previous===undefined)delete process.env.INVITATION_TRACKING_ENABLED;else process.env.INVITATION_TRACKING_ENABLED=previous;}
});
test('anonymous session retries keep the visitor name and relationship immutable',async()=>{
 const previous=process.env.INVITATION_TRACKING_ENABLED;process.env.INVITATION_TRACKING_ENABLED='true';
 const context=defaultVisitorContext('huy',{name:'QA Visitor',relation:'em'}),flow=prepareFlow(readProfileData('dialogues/junior.vi.json','huy'),context),rows=new Map();
 const db={from(table){assert.equal(table,'anonymous_sessions');return {
  upsert(row){if(!rows.has(row.id))rows.set(row.id,{...row,expires_at:new Date(Date.now()+86400000).toISOString()});return Promise.resolve({data:null,error:null});},
  select(){const filters={};const query={eq(field,value){filters[field]=value;return query;},single(){const row=[...rows.values()].find(item=>Object.entries(filters).every(([field,value])=>item[field]===value));return Promise.resolve({data:row||null,error:row?null:{message:'missing'}});}};return query;}
 };}};
 const body={code:'default',startId:'22222222-2222-4222-8222-222222222222',startToken:'b'.repeat(43),flowRevision:flow.contentRevision,initialNodeId:flow.startNodeId,viewerName:'QA Visitor',viewerRelation:'em'};
 try{
  const first=await startVisit(body,'huy',db),retry=await startVisit(body,'huy',db);assert.equal(retry.sessionId,first.sessionId);
  await assert.rejects(startVisit({...body,viewerName:'Changed Name'},'huy',db),error=>error.status===409);
  const saved=rows.get(body.startId);assert.equal(saved.viewer_name,'QA Visitor');assert.equal(saved.viewer_relation,'em');
 }finally{if(previous===undefined)delete process.env.INVITATION_TRACKING_ENABLED;else process.env.INVITATION_TRACKING_ENABLED=previous;}
});
test('lost network acknowledgement retries the same event IDs without blocking subsequent navigation',async()=>{
 const f=fixture(),calls=[];let attempts=0;
 const request=async(url,args)=>{
  const body=JSON.parse(args.body);
  if(body.action==='start')return {ok:true,status:200,json:async()=>({sessionId:'visit',token:'opaque-token'})};
  calls.push(body.events);if(attempts++===0)throw Error('Network disconnected after send');
  return {ok:true,status:200,json:async()=>({})};
 };
 const recorder=createInteractionRecorder({...f,initialNodeId:'greeting',request});recorder.activate();recorder.observe('greet_friendly');
 await pause(20);recorder.observe('grad_news');await pause(1150);
 assert.ok(calls.length>=2);assert.equal(calls[0][0].eventId,calls[1][0].eventId);assert.equal(calls[1][0].sequence,1);assert.ok(calls.flat().some(e=>e.nodeId==='grad_news'));recorder.stop();
});
test('import preserves inactive state and independent pronouns, conflicts require a fresh signed preview',()=>{
 const row={code:'test',name:'Test',self:'con',address:'mẹ',recipient_self:'mẹ',recipient_address:'con',dialogue_type:'friend',active:true};
 const existing={...row,id:'11111111-1111-4111-8111-111111111111',version:3,active:false};
 const diff=importDiff([{...row,name:'Updated'}],[existing]);assert.equal(diff.changes[0].after.active,false);assert.equal(diff.changes[0].after.recipient_self,'mẹ');
 assert.throws(()=>importDiff([row,row],[]));
 const plan={actor:'test',rows:[row]},sig=signPlan(plan,'secret');assert.equal(verifyPlan(plan,sig,'secret'),true);assert.equal(verifyPlan({...plan,actor:'other'},sig,'secret'),false);
 assert.ok(exportCsv([['=cmd','+sum','@formula','-2']]).includes("'=cmd"));
});
test('API mutation rejects cross-origin or malformed requests before accessing credentials',async()=>{
 const response=()=>({statusCode:200,headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.statusCode=code;return this;},json(body){this.body=body;return this;}});
 for(const handler of [adminHandler,interactionHandler]){
  const res=response();await handler({method:'POST',url:'/api/admin',headers:{host:'example.test',origin:'https://evil.test','content-type':'application/json'},body:{}},res);assert.equal(res.statusCode,403);assert.match(res.headers['Cache-Control'],/no-store/);
 }
});
