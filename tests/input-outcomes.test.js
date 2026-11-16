import test from 'node:test';
import assert from 'node:assert/strict';
import {selectResponseResult} from '../server/jev.js';
import {routeInput} from '../src/dialogue/routing.js';

test('routing records provider failure reasons without logging messages or errors',async()=>{
 const bank={fallbackNodeId:'fallback',allowedResponseNodeIds:['reply'],intentDescriptions:{reply:'test'}};
 const run=async(fetchImpl,apiKey='fixture')=>selectResponseResult({sceneId:'fixture',message:'test',bank},{apiKey,fetchImpl});
 assert.equal((await run(null,'')).outcome,'provider_missing');
 assert.equal((await run(async()=>({ok:false}))).outcome,'provider_http');
 assert.equal((await run(async()=>{throw new DOMException('timeout','TimeoutError');})).outcome,'provider_timeout');
 assert.equal((await run(async()=>{throw Error('private upstream details');})).outcome,'provider_network');
 for(const [answer,outcome] of [[{choice:'reply',confidence:.9},'classified'],[{choice:'reply',confidence:.1},'uncertain'],[{choice:'fallback',confidence:.9},'uncertain'],[{choice:'bogus',confidence:.9},'invalid_response']]){
  const result=await run(async()=>({ok:true,json:async()=>({answers:{route:answer}})}));assert.equal(result.outcome,outcome);assert.equal(result.responseNodeId,outcome==='classified'?'reply':'fallback');
 }
});

test('browser routing distinguishes timeout, cancellation, HTTP and network fallback',async()=>{
 const original=globalThis.fetch,node={id:'input',sceneId:'fixture',fallbackNext:'fallback'},controller=new AbortController();
 try{
  globalThis.fetch=async()=>({ok:false});assert.equal((await routeInput(node,'test',controller.signal)).outcome,'http_error');
  globalThis.fetch=async()=>{throw new DOMException('timeout','TimeoutError');};assert.equal((await routeInput(node,'test',controller.signal)).outcome,'timeout');
  globalThis.fetch=async()=>{throw Error('offline');};assert.equal((await routeInput(node,'test',controller.signal)).outcome,'network_error');
  controller.abort();assert.equal((await routeInput(node,'test',controller.signal)).outcome,'cancelled');
  globalThis.fetch=async()=>Response.json({responseNodeId:'reply',outcome:'invented'});assert.equal((await routeInput(node,'test',new AbortController().signal)).outcome,'invalid_response');
 }finally{globalThis.fetch=original;}
});
