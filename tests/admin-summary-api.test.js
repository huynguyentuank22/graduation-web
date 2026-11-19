import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/admin.js';

test('summary API authenticates and scopes one RPC; failures never return cached counts',async()=>{
 const originalFetch=globalThis.fetch;
 const names=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY'];
 const previous=Object.fromEntries(names.map(key=>[key,process.env[key]]));
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_PUBLISHABLE_KEY:'fixture-publishable',SUPABASE_SECRET_KEY:'fixture-secret'});
 const actor='11111111-1111-4111-8111-111111111111';
 let mode='allowed',calls=[];
 globalThis.fetch=async(url,options)=>{
  const path=new URL(url).pathname;calls.push(path);
  if(path==='/auth/v1/user')return Response.json({id:actor,email:'qa@example.invalid'});
  if(path==='/rest/v1/admin_memberships')return Response.json(mode==='denied'?[]:[{profile_id:'lina',role:'viewer'}]);
  assert.equal(path,'/rest/v1/rpc/invitation_admin_summary');
  assert.deepEqual(JSON.parse(options.body),{p_actor:actor,p_profile:'lina'});
  return mode==='failure'?Response.json({message:'test failure',code:'XX000'},{status:500}):Response.json({total:7,sent:3,unsent:4,sentRsvp:{base:3,yes:1,maybe:0,no:0},anonymous:{openedRsvp:{base:2,yes:0,maybe:1,no:0}}});
 };
 const request=async cookie=>{
  const response={headers:{},setHeader(k,v){this.headers[k]=v;},status(code){this.statusCode=code;return this;},json(data){this.body=data;}};
  await handler({method:'GET',url:'/api/admin?action=summary&profile=lina',headers:{cookie:cookie?'grad_admin_access=fixture-token':'','x-admin-request':'1'}},response);
  return response;
 };
 try{
  let response=await request(true);assert.equal(response.body.total,7);assert.deepEqual(response.body.sentRsvp,{base:3,yes:1,maybe:0,no:0});assert.equal(response.body.anonymous.openedRsvp.base,2);assert.match(response.headers['Cache-Control'],/no-store/);assert.match(response.headers['Server-Timing'],/db;dur=/);assert.equal(calls.filter(path=>path.endsWith('invitation_admin_summary')).length,1);
  mode='denied';calls=[];response=await request(true);assert.equal(response.statusCode,403);assert.ok(!calls.some(path=>path.includes('/rpc/')));
  calls=[];response=await request(false);assert.equal(response.statusCode,401);assert.equal(calls.length,0);
  mode='failure';response=await request(true);assert.equal(response.statusCode,503);assert.equal(response.body.total,undefined);
 }finally{globalThis.fetch=originalFetch;for(const key of names){if(previous[key]===undefined)delete process.env[key];else process.env[key]=previous[key];}}
});
