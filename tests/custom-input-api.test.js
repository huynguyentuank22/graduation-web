import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/admin.js';
import { readProfileData } from '../server/profile.js';

test('custom inputs require admin membership and scope both sources to the selected profile',async()=>{
 const oldFetch=globalThis.fetch,env={...process.env};
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_PUBLISHABLE_KEY:'fixture',SUPABASE_SECRET_KEY:'fixture'});
 let denied=false,calls=[],revision='old:friend';
 globalThis.fetch=async url=>{
  const u=new URL(url);calls.push(u);
  if(u.pathname==='/auth/v1/user')return Response.json({id:'11111111-1111-4111-8111-111111111111',email:'test@example.invalid'});
  if(u.pathname.endsWith('admin_memberships'))return Response.json(denied?[]:[{profile_id:'lina',role:'viewer'}]);
  assert.equal(u.searchParams.get('profile_id'),'eq.lina');
  if(u.pathname.endsWith('anonymous_sessions'))return Response.json({flow_revision:revision,viewer_name:'An',viewer_relation:'ban'});
  if(u.pathname.endsWith('visit_sessions'))return Response.json({flow_revision:revision,recipient_id:'11111111-1111-4111-8111-111111111111',started_at:'2026-11-18T04:04:52Z',started_from_beginning:true});
  if(u.pathname.endsWith('recipients'))return Response.json({name:'An',self:'tui',address:'bạn',recipient_self:'tui',recipient_address:'bạn',dialogue_type:'friend'});
  const eventId=u.pathname.endsWith('anonymous_events')?'22222222-2222-4222-8222-222222222222':'33333333-3333-4333-8333-333333333333';
  if(u.searchParams.get('type')==='eq.input_result'){
   assert.ok(u.searchParams.get('details->>inputEventId').includes(eventId));
   return Response.json([{details:{inputEventId:eventId,outcome:'classified',responseNodeId:'reply'}}]);
  }
  if(!u.searchParams.has('type')){
   assert.ok(['/rest/v1/anonymous_events','/rest/v1/interaction_events'].includes(u.pathname));assert.equal(u.searchParams.get('session_id'),'eq.11111111-1111-4111-8111-111111111111');assert.equal(u.searchParams.get('order'),'sequence.asc');return Response.json([{type:'node_view',details:{sourceNodeId:'end_yes'}}]);
  }
  assert.equal(u.searchParams.get('type'),'eq.custom_input');assert.equal(u.searchParams.get('limit'),'100');
  return Response.json([{event_id:eventId,session_id:'fixture',input_text:'<b>literal</b>',received_at:u.pathname.endsWith('anonymous_events')?'2026-11-17T02:00:00Z':'2026-11-17T01:00:00Z'}]);
 };
 const request=async(cookie,action='custom-inputs',source='default')=>{const res={setHeader(){},status(c){this.statusCode=c;return this;},json(b){this.body=b;}};await handler({method:'GET',url:`/api/admin?action=${action}&profile=lina&source=${source}&sessionId=11111111-1111-4111-8111-111111111111`,headers:{cookie:cookie?'grad_admin_access=test':'','x-admin-request':'1'}},res);return res;};
 try{
  let r=await request(true);assert.equal(r.body.rows.length,2);assert.equal(r.body.rows[0].source,'default');assert.equal(r.body.rows[1].input_text,'<b>literal</b>');
  assert.equal(r.body.rows[0].result.outcome,'classified');
  r=await request(true,'session-detail');assert.equal(r.body.events[0].details.sourceNodeId,'end_yes');assert.equal(r.body.flow,null);
  revision=readProfileData('dialogues/friend.vi.json','lina').contentRevision+':friend';r=await request(true,'session-detail');assert.ok(r.body.flow.nodes.find(n=>n.id==='greeting').text.includes('An'));
  revision='personalized-46d03627e5a2-3:friend';r=await request(true,'session-detail');assert.ok(r.body.flow.nodes.find(n=>n.id==='greeting').text.includes('An'));assert.equal(r.body.flow.nodes.some(n=>n.id==='post_toolbar_wishes'),false);
  r=await request(true,'session-detail','recipient');assert.equal(r.body.historyVersion,2);assert.ok(r.body.flow.nodes.find(n=>n.id==='greet_friendly').text);assert.ok(r.body.flow.nodes.find(n=>n.id==='greeting').options.find(o=>o.id==='coffee').label);
  assert.equal(r.body.initialEvent.node_id,'greeting');assert.equal(r.body.initialEvent.received_at,'2026-11-18T04:04:52Z');assert.equal(r.body.initialEvent.initial,true);
  denied=true;calls=[];r=await request(true);assert.equal(r.statusCode,403);assert.ok(!calls.some(u=>u.pathname.endsWith('_events')));
  calls=[];r=await request(true,'session-detail');assert.equal(r.statusCode,403);assert.ok(!calls.some(u=>u.pathname.endsWith('_events')));
  calls=[];r=await request(false);assert.equal(r.statusCode,401);assert.equal(calls.length,0);
 }finally{globalThis.fetch=oldFetch;for(const key of ['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY']){if(env[key]===undefined)delete process.env[key];else process.env[key]=env[key];}}
});
