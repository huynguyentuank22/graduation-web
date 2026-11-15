import test from 'node:test';
import assert from 'node:assert/strict';
import { readProfileData } from '../server/profile.js';
import { prepareFlow, defaultContext } from '../src/dialogue/personalization.js';
import { createInteractionRecorder } from '../src/experience/tracking.js';
import { trackingGraph } from '../server/tracking.js';
import { importDiff, signPlan, verifyPlan } from '../server/recipient-import.js';
import { exportCsv } from '../src/admin/csv.js';
import adminHandler from '../api/admin.js';
import interactionHandler from '../api/interaction.js';

const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const fixture=()=>{const context={...defaultContext('huy'),recipientKey:'anonymous-fixture',trackingEnabled:true};return {context,flow:prepareFlow(readProfileData('dialogues/friend.vi.json','huy'),context),banks:readProfileData('response-bank.vi.json','huy').banks};};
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
 assert.deepEqual(graph.edges.filter(e=>e.from==='grad_custom_question'),[{from:'grad_custom_question',to:'invite_intro_2'}]);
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
