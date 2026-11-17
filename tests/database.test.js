import test from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { readFile, readdir } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { readProfileData } from '../server/profile.js';
import { trackingGraph } from '../server/tracking.js';
import { createDialogueEngine } from '../src/dialogue/engine.js';

export async function testDatabase() {
 const db=new PGlite();
 await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
 create schema auth;create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema public,auth to anon,authenticated,service_role;grant execute on function auth.uid() to authenticated;
 `);
 const migrations=new URL('../supabase/migrations/',import.meta.url);
 for(const name of (await readdir(migrations)).filter(n=>n.endsWith('.sql')).sort())await db.exec(await readFile(new URL(name,migrations),'utf8'));
 return db;
}

test('named and default input logs validate location/token, deduplicate text and preserve progress',async()=>{
 const db=await testDatabase();
 try{
  const person=randomUUID(),hash='a'.repeat(64);
  await db.query("insert into recipients(id,profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type) values ($1,'huy','input-test','Test','tui','ban','tui','ban','friend')",[person]);
  const graph={nodeSources:{greeting:['greeting_variant']},edges:[{from:'greeting',to:'input',optionId:'custom'},{from:'greeting',to:'reply',optionId:'custom'}],inputNodeIds:['input'],invitationNodeId:'card',completionNodeId:'end'};
  for(const anonymous of [false,true]){
   const session=randomUUID(),table=anonymous?'anonymous_events':'interaction_events',sessions=anonymous?'anonymous_sessions':'visit_sessions';
   await db.query(`insert into ${sessions}(id,profile_id,${anonymous?'':'recipient_id,'}token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values ($1,'huy',${anonymous?'':'$4,'}$2,'input-test',$3,'greeting',true)`,anonymous?[session,hash,graph]:[session,hash,graph,person]);
   const ingest=(events,profile='huy',token=hash)=>db.query(`select invitation_ingest_${anonymous?'anonymous_':''}events($1,$2,$3,$4)`,[session,profile,token,JSON.stringify(events)]);
   const event={eventId:randomUUID(),sequence:1,type:'custom_input',fromNodeId:'greeting',nodeId:'greeting',inputNodeId:'input',inputText:'<b>hello</b> '+ '\u{1f600}'.repeat(180)};
   await assert.rejects(ingest([event],'lina'));await assert.rejects(ingest([event],'huy','b'.repeat(64)));
   await assert.rejects(ingest([{...event,inputNodeId:'elsewhere'}]));await assert.rejects(ingest([{...event,inputText:'x'.repeat(201)}]));
   await ingest([event]);await ingest([event]);await assert.rejects(ingest([{...event,inputText:'changed'}]));
   assert.equal((await db.query(`select count(*)::int n from ${table}`)).rows[0].n,1);
   assert.equal((await db.query(`select input_text from ${table}`)).rows[0].input_text,event.inputText);
   const progress=(await db.query(`select current_node_id,invitation_opened,completed from ${sessions} where id=$1`,[session])).rows[0];assert.deepEqual(progress,{current_node_id:'greeting',invitation_opened:false,completed:false});
   const result={eventId:randomUUID(),sequence:2,type:'input_result',fromNodeId:'greeting',nodeId:'greeting',details:{inputEventId:event.eventId,outcome:'classified',responseNodeId:'reply'}};
   await assert.rejects(ingest([{...result,details:{...result.details,inputEventId:randomUUID()}}]));
   await assert.rejects(ingest([{...result,details:{...result.details,outcome:'invented'}}]));
   await ingest([result]);await ingest([result]);await assert.rejects(ingest([{...result,details:{...result.details,outcome:'timeout'}}]));
   const view={eventId:randomUUID(),sequence:3,type:'node_view',fromNodeId:'greeting',nodeId:'greeting',details:{sourceNodeId:'greeting_variant'}};
   await assert.rejects(ingest([{...view,details:{sourceNodeId:'invented'}}]));await ingest([view]);await ingest([view]);
   const second={...event,eventId:randomUUID(),sequence:4};await ingest([second]);
   const cancel={eventId:randomUUID(),sequence:5,type:'input_result',fromNodeId:'greeting',nodeId:'greeting',details:{inputEventId:second.eventId,outcome:'cancelled'}};
   await assert.rejects(ingest([{...cancel,details:{...cancel.details,responseNodeId:'reply'}}]));await ingest([cancel]);
   await ingest([{eventId:randomUUID(),sequence:6,type:'transition',fromNodeId:'greeting',nodeId:'reply',optionId:'custom'}]);
   for(const role of ['anon','authenticated']){await db.exec(`set role ${role}`);try{const visible=await db.query(`select input_text from ${table}`);assert.equal(visible.rows.length,0);}catch(error){if(error.code!=='42501')throw error;}await db.exec('reset role');}
  }
 }finally{await db.close();}
});

test('toolbar continuation upgrades existing snapshots and records invitation before post RSVP',async()=>{
 const db=await testDatabase();
 try{
  const cases=[],hash='a'.repeat(64);
  for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
   const flow=readProfileData(`dialogues/${kind}.vi.json`,profile),{banks}=readProfileData('response-bank.vi.json',profile),graph=trackingGraph(flow,banks),person=randomUUID();
   graph.edges=graph.edges.filter(e=>e.optionId!=='invitation_shortcut');
   await db.query("insert into recipients(id,profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type) values($1,$2,$3,'Test','tui','ban','tui','ban',$4)",[person,profile,'shortcut-'+kind,kind]);
   for(const anonymous of [false,true]){
    const session=randomUUID();
    if(anonymous)await db.query('insert into anonymous_sessions(id,profile_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values($1,$2,$3,$4,$5,$6,true)',[session,profile,hash,flow.contentRevision,graph,flow.startNodeId]);
    else await db.query('insert into visit_sessions(id,profile_id,recipient_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values($1,$2,$3,$4,$5,$6,$7,true)',[session,profile,person,hash,flow.contentRevision,graph,flow.startNodeId]);
    cases.push({session,profile,person,flow,anonymous});
   }
  }
  await db.exec(await readFile(new URL('../supabase/migrations/20261117040609_invitation_toolbar_continue.sql',import.meta.url),'utf8'));
  for(const {session,profile,person,flow,anonymous} of cases){
   const ingest=events=>db.query(`select invitation_ingest_${anonymous?'anonymous_':''}events($1,$2,$3,$4)`,[session,profile,hash,JSON.stringify(events)]);
   const events=[{eventId:randomUUID(),sequence:1,type:'transition',fromNodeId:flow.startNodeId,nodeId:flow.invitationNodeId,optionId:'invitation_shortcut'},{eventId:randomUUID(),sequence:2,type:'transition',fromNodeId:flow.invitationNodeId,nodeId:flow.postInvitationStartNodeId}];
   await ingest(events);await ingest(events);
   const table=anonymous?'anonymous_sessions':'visit_sessions';const state=(await db.query(`select * from ${table} where id=$1`,[session])).rows[0];assert.equal(state.current_node_id,flow.postInvitationStartNodeId);assert.equal(state.invitation_opened,true);assert.equal(state.completed,false);
   await assert.rejects(ingest([{eventId:randomUUID(),sequence:3,type:'transition',fromNodeId:flow.postInvitationStartNodeId,nodeId:flow.invitationNodeId,optionId:'invitation_shortcut'}]));
   const choice=(await db.query(anonymous?'select latest_attendance_choice from anonymous_sessions where id=$1':'select latest_attendance_choice from recipient_progress where recipient_id=$1',[anonymous?session:person])).rows[0];assert.equal(choice.latest_attendance_choice,null);
  }
 }finally{await db.close();}
});

test('admin summary is exact, scoped, empty-safe and restricted to the trusted API',async()=>{
 const db=await testDatabase();
 try {
  const owner=randomUUID(),viewer=randomUUID(),outsider=randomUUID();
  await db.query('insert into auth.users values ($1),($2),($3)',[owner,viewer,outsider]);
  await db.query("insert into admin_memberships values ($1,'huy','owner'),($1,'lina','owner'),($2,'huy','viewer')",[owner,viewer]);
  const summary=async(actor=owner,profile='huy')=>(await db.query('select invitation_admin_summary($1,$2) summary',[actor,profile])).rows[0].summary;
  const zero=await summary();assert.equal(zero.total,0);assert.equal(zero.sent,0);assert.equal(zero.anonymous.visits,0);
  await db.exec(`insert into recipients(profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type,active,sent_at)
   select 'huy','summary-'||i,'Test','tui','ban','tui','ban','friend',i%2=0,case when i%3=0 then now() end from generate_series(1,1203) i;
   insert into recipient_progress(profile_id,recipient_id,first_invitation_opened_at,first_completed_at,latest_attendance_choice)
   select profile_id,id,case when active then now() end,case when sent_at is not null then now() end,case when active then 'yes' else 'maybe' end from recipients;
   insert into anonymous_sessions(id,profile_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning,invitation_opened,completed,latest_attendance_choice,started_at)
   select gen_random_uuid(),'huy',repeat('a',64),'test','{}','end',true,true,true,'no',now()-i*interval '1 day' from generate_series(1,91) i;`);
  const counts=await summary();assert.equal(counts.total,1203);assert.equal(counts.active,601);assert.equal(counts.sent,401);assert.equal(counts.unsent,802);assert.equal(counts.opened,1203);assert.equal(counts.invitation,601);assert.equal(counts.completed,401);assert.equal(counts.yes,601);assert.equal(counts.maybe,602);assert.equal(counts.no,0);
  assert.equal(counts.anonymous.visits,89);assert.equal(counts.anonymous.no,89);
  assert.deepEqual(await summary(viewer),counts);assert.deepEqual(await summary(owner,'lina'),zero);
  await assert.rejects(summary(viewer,'lina'));await assert.rejects(summary(outsider));await assert.rejects(summary(null));
  for(const role of ['anon','authenticated']){await db.exec(`set role ${role}`);await assert.rejects(summary(owner));await db.exec('reset role');}
  await db.exec('set role service_role');assert.deepEqual(await summary(owner),counts);await db.exec('reset role');
 }finally{await db.close();}
});

test('ver3 runtime graphs persist named and anonymous choices and complete only at the ending',async()=>{
 const db=await testDatabase();
 try {
  for(const profile of ['huy','lina'])for(const kind of ['friend','senior','junior']){
   const flow=readProfileData(`dialogues/${kind}.vi.json`,profile);
   const {banks}=readProfileData('response-bank.vi.json',profile);
   for(const answer of ['yes','maybe','no']){
    const engine=createDialogueEngine(flow,{banks}),events=[];
    while(engine.current().type!=='end'){
     assert.ok(events.length<100);
     const node=engine.current();let optionId;
     if(node.type==='choice'){
      optionId=node.id===flow.postInvitationStartNodeId?answer:node.options[0].id;
      assert.equal(engine.choose(optionId),true);
     }else assert.equal(engine.advance(),true);
     events.push({eventId:randomUUID(),sequence:events.length+1,type:'transition',fromNodeId:node.id,nodeId:engine.current().id,...(optionId?{optionId}:{})});
    }
    assert.equal(engine.current().sourceNodeId,`end_${answer}`);
    const person=randomUUID(),hash='a'.repeat(64),graph=JSON.stringify(trackingGraph(flow,banks));
    await db.query("insert into recipients(id,profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type) values ($1,$2,$3,'Test','tui','ban','tui','ban',$4)",[person,profile,`qa-${kind}-${answer}`,kind]);
    for(const anonymous of [false,true]){
     const session=randomUUID();
     if(anonymous)await db.query('insert into anonymous_sessions(id,profile_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values ($1,$2,$3,$4,$5,$6,true)',[session,profile,hash,flow.contentRevision,graph,flow.startNodeId]);
     else await db.query('insert into visit_sessions(id,profile_id,recipient_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values ($1,$2,$3,$4,$5,$6,$7,true)',[session,profile,person,hash,flow.contentRevision,graph,flow.startNodeId]);
     const ingest=batch=>db.query(`select ${anonymous?'invitation_ingest_anonymous_events':'invitation_ingest_events'}($1,$2,$3,$4::jsonb)`,[session,profile,hash,JSON.stringify(batch)]);
     const table=anonymous?'anonymous_sessions':'visit_sessions';
     await ingest(events.slice(0,-1));
     assert.equal((await db.query(`select completed from ${table} where id=$1`,[session])).rows[0].completed,false);
     await ingest(events.slice(-1));await ingest(events.slice(-1));
     assert.equal((await db.query(`select completed from ${table} where id=$1`,[session])).rows[0].completed,true);
     const progress=(await db.query(anonymous?'select latest_attendance_choice from anonymous_sessions where id=$1':'select latest_attendance_choice,first_completed_at from recipient_progress where recipient_id=$1',[anonymous?session:person])).rows[0];
     assert.equal(progress.latest_attendance_choice,answer);
     if(!anonymous)assert.ok(progress.first_completed_at);
    }
   }
  }
 }finally{await db.close();}
});

test('manual sent marker is scoped, audited, idempotent and survives recipient edits',async()=>{
 const db=await testDatabase();
 try{
  const owner=randomUUID(),viewer=randomUUID(),editor=randomUUID();
  for(const user of [owner,viewer,editor])await db.query('insert into auth.users values ($1)',[user]);
  await db.query("insert into admin_memberships values ($1,'huy','owner'),($2,'huy','viewer'),($3,'huy','editor')",[owner,viewer,editor]);
  const row={code:'sent-test',name:'Test',self:'tui',address:'ban',recipient_self:'tui',recipient_address:'ban',dialogue_type:'friend',active:true};
  const save=async data=>(await db.query("select invitation_save_recipients($1,'huy',$2::jsonb) rows",[owner,JSON.stringify([data])])).rows[0].rows[0];
  const person=await save(row);
  assert.equal(person.sent_at,null);
  const mark=async(actor,sent,version=person.version,profile='huy')=>(await db.query('select (invitation_mark_sent($1,$2,$3,$4,$5)).*',[actor,profile,person.id,sent,version])).rows[0];
  await assert.rejects(mark(viewer,true));await assert.rejects(mark(owner,true,1,'lina'));await assert.rejects(mark(owner,true,0));
  const sent=await mark(editor,true);assert.ok(sent.sent_at);assert.equal(sent.version,2);
  assert.equal((await mark(editor,true)).sent_at.getTime(),sent.sent_at.getTime());
  assert.equal((await db.query("select count(*)::int n from admin_audit_events where action='mark_sent'")).rows[0].n,1);
  const edited=await save({...row,id:person.id,version:sent.version,name:'Edited'});
  assert.ok(edited.sent_at);
  await assert.rejects(mark(editor,false,sent.version));
  const unsent=await mark(owner,false,edited.version);assert.equal(unsent.sent_at,null);
  assert.equal((await db.query('select count(*)::int n from recipient_progress')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from recipients where sent_at is null')).rows[0].n,1);
  for(const role of ['anon','authenticated']){
   await db.exec(`set role ${role}`);await assert.rejects(mark(owner,true,unsent.version));await db.exec('reset role');
  }
 }finally{await db.close();}
});

test('anonymous visits validate graph, isolate profiles, retry once, and expire without touching recipients',async()=>{
 const db=await testDatabase();
 try {
  const id=randomUUID(),hash='a'.repeat(64),graph={edges:[{from:'start',to:'invite'},{from:'invite',to:'question'},{from:'question',to:'end',optionId:'yes'}],invitationNodeId:'invite',completionNodeId:'end',attendanceNodeId:'question'};
  await db.query("insert into anonymous_sessions(id,profile_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values ($1,'huy',$2,'rev1',$3,'start',true)",[id,hash,JSON.stringify(graph)]);
  const events=[['start','invite'],['invite','question'],['question','end','yes']].map(([fromNodeId,nodeId,optionId],index)=>({eventId:randomUUID(),sequence:index+1,type:'transition',fromNodeId,nodeId,...(optionId?{optionId}:{})}));
  const ingest=(events,profile='huy',token=hash)=>db.query('select invitation_ingest_anonymous_events($1,$2,$3,$4::jsonb)',[id,profile,token,JSON.stringify(events)]);
  await assert.rejects(ingest(events,'lina'));await assert.rejects(ingest(events,'huy','b'.repeat(64)));
  await assert.rejects(ingest([{...events[0],nodeId:'end'}]));
  await ingest(events);await ingest(events);
  const session=(await db.query('select * from anonymous_sessions')).rows[0];
  assert.equal(session.completed,true);assert.equal(session.invitation_opened,true);assert.equal(session.latest_attendance_choice,'yes');
  assert.equal((await db.query('select count(*)::int n from anonymous_events')).rows[0].n,3);
  assert.equal((await db.query('select count(*)::int n from recipients')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from recipient_progress')).rows[0].n,0);
  await assert.rejects(ingest([{...events[0],nodeId:'question'}]));
  for(const role of ['anon','authenticated']) {
   await db.exec(`set role ${role}`);
   await assert.rejects(db.query('select * from anonymous_sessions'));await assert.rejects(db.query('select * from anonymous_events'));await assert.rejects(ingest(events));
   await db.exec('reset role');
  }
  await db.query("update anonymous_sessions set started_at=now()-interval '91 days'");
  await db.query('select invitation_private.prune_history()');
  assert.equal((await db.query('select count(*)::int n from anonymous_sessions')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int n from anonymous_events')).rows[0].n,0);
 }finally{await db.close();}
});
test('database rebuild, RLS, scoped mutations and atomic event replay',async()=>{
 const db=await testDatabase();
 try {
  const actor='11111111-1111-4111-8111-111111111111',other='22222222-2222-4222-8222-222222222222';
  await db.query('insert into auth.users values ($1),($2)',[actor,other]);
  await db.query("insert into admin_memberships values ($1,'huy','owner')",[actor]);
  const row={code:'guest-test',name:'Test',self:'tui',address:'bạn',recipient_self:'tui',recipient_address:'bạn',dialogue_type:'friend',active:true};
  const save=async(a,p,rows)=>(await db.query('select invitation_save_recipients($1,$2,$3::jsonb) as result',[a,p,JSON.stringify(rows)])).rows[0].result;
  const [recipient]=await save(actor,'huy',[row]);
  await assert.rejects(save(actor,'lina',[row]));
  await assert.rejects(save(other,'huy',[row]));
  await assert.rejects(save(actor,'huy',[{...row,id:recipient.id,version:0}]));
  await assert.rejects(save(actor,'huy',[{...row,code:'new-code'},row]));
  assert.equal((await db.query('select count(*)::int as count from recipients')).rows[0].count,1,'Batch failure rolls back every row');
  await db.exec('set role anon');await assert.rejects(db.query('select * from recipients'));await assert.rejects(db.query('select invitation_save_recipients($1,$2,$3::jsonb)',[actor,'huy',JSON.stringify([row])]));
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub',$1,false)",[other]);await db.exec('set role authenticated');
  assert.equal((await db.query('select * from recipients')).rows.length,0);await assert.rejects(db.query('select * from visit_sessions'));
  await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[actor]);await db.exec('set role authenticated');
  assert.equal((await db.query('select * from recipients')).rows.length,1);await assert.rejects(db.query("update recipients set active=false"));await db.exec('reset role');
  const session='33333333-3333-4333-8333-333333333333',token='a'.repeat(64);
  const graph={invitationNodeId:'card',completionNodeId:'end',attendanceNodeId:'question',edges:[{from:'start',to:'card'},{from:'card',to:'question'},{from:'question',to:'end',optionId:'yes'},{from:'question',to:'end',optionId:'no'}]};
  await db.query("insert into visit_sessions(id,profile_id,recipient_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning) values ($1,'huy',$2,$3,'rev1',$4,'start',true)",[session,recipient.id,token,JSON.stringify(graph)]);
  const events=[{eventId:'44444444-4444-4444-8444-444444444444',sequence:1,type:'transition',fromNodeId:'start',nodeId:'card'},{eventId:'55555555-5555-4555-8555-555555555555',sequence:2,type:'transition',fromNodeId:'card',nodeId:'question'},{eventId:'66666666-6666-4666-8666-666666666666',sequence:3,type:'transition',fromNodeId:'question',nodeId:'end',optionId:'yes'}];
  const ingest=(events,profile='huy',hash=token)=>db.query('select invitation_ingest_events($1,$2,$3,$4::jsonb)',[session,profile,hash,JSON.stringify(events)]);
  await assert.rejects(ingest(events,'lina'));await assert.rejects(ingest(events,'huy','b'.repeat(64)));
  await assert.rejects(ingest([{...events[0],nodeId:'end'}]));
  await ingest(events);await ingest(events);
  assert.equal((await db.query('select count(*)::int as n from interaction_events')).rows[0].n,3);
  const progress=(await db.query('select * from recipient_progress')).rows[0];assert.ok(progress.first_completed_at);assert.equal(progress.latest_attendance_choice,'yes');
  const older=randomUUID();
  await db.query("insert into visit_sessions(id,profile_id,recipient_id,token_hash,flow_revision,graph_snapshot,current_node_id,started_from_beginning,started_at) values ($1,'huy',$2,$3,'rev0',$4,'start',true,now()-interval '1 day')",[older,recipient.id,token,JSON.stringify(graph)]);
  const oldEvents=events.map((e,index)=>({...e,eventId:randomUUID(),...(index===2?{optionId:'no'}:{})}));
  await db.query("select invitation_ingest_events($1,'huy',$2,$3::jsonb)",[older,token,JSON.stringify(oldEvents)]);
  const later=(await db.query('select * from recipient_progress')).rows[0];assert.equal(later.latest_attendance_choice,'yes','Late old session cannot replace the newer answer');assert.equal(String(later.first_completed_at),String(progress.first_completed_at));
  await assert.rejects(db.query("select invitation_set_membership($1,'huy',$1,'none')",[actor]),'Last owner cannot be removed');
  await db.query("update interaction_events set received_at=now()-interval '91 days'");
  await db.query("update visit_sessions set last_seen_at=now()-interval '91 days'");
  await db.query('select invitation_private.prune_history()');
  assert.equal((await db.query('select count(*)::int as n from interaction_events')).rows[0].n,0);
  assert.equal((await db.query('select count(*)::int as n from recipients')).rows[0].n,1);
  assert.equal(String((await db.query('select first_completed_at from recipient_progress')).rows[0].first_completed_at),String(progress.first_completed_at));
  await save(actor,'huy',[{...recipient,active:false}]);
  await assert.rejects(ingest(events));
 } finally {await db.close();}
});
