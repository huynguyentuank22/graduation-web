import { endpoint, sameOrigin, bodyJson, rateLimit, fail, cookies } from '../server/http.js';
import { supabaseClient, result, databaseConfig } from '../server/supabase.js';
import { requireAdmin, setAdminCookies } from '../server/admin-auth.js';
import { orderedAdminMemberships } from '../server/admin-preference.js';
import { validateRecipient, importDiff, signPlan, verifyPlan } from '../server/recipient-import.js';
import { wishPage,pageWishes,wishRpc } from '../server/wishes.js';
import { wishUuid } from '../src/guestbook-contract.js';

const recipientFields='id,profile_id,code,name,self,address,recipient_self,recipient_address,dialogue_type,active,version,created_at,updated_at,disabled_at,sent_at';
export default endpoint(async(req,res)=>{
 const url=new URL(req.url,'http://local'),action=url.searchParams.get('action')||'me';
 if(!['GET','POST'].includes(req.method)) fail(405,'Method not allowed');
 let body={};
 if(req.method==='POST') {sameOrigin(req);body=bodyJson(req);rateLimit(req,'admin-write',60);}
 const auth=supabaseClient({auth:true});
 if(action==='login'&&req.method==='POST') {
  rateLimit(req,'admin-login',8);
  if(typeof body.email!=='string'||body.email.length>254||typeof body.password!=='string'||body.password.length>1024) fail(400,'Invalid credentials');
  const {data,error}=await auth.auth.signInWithPassword({email:body.email,password:body.password});
  if(error||!data.session) fail(401,'Sign-in failed');
  const memberships=orderedAdminMemberships(await result(supabaseClient().from('admin_memberships').select('profile_id,role').eq('user_id',data.user.id)),data.user);
  if(!memberships.length) fail(403,'No admin membership');
  setAdminCookies(req,res,data.session);return res.json({ok:true,email:data.user.email,memberships,trackingEnabled:databaseConfig().tracking});
 }
 if(action==='logout'&&req.method==='POST') {
  const token=cookies(req).grad_admin_access;
  if(token) await supabaseClient().auth.admin.signOut(token,'local');
  setAdminCookies(req,res,null);return res.json({ok:true});
 }
 const profile=url.searchParams.get('profile')||'huy';
 if(!['huy','lina'].includes(profile)) fail(400,'Unknown profile');
 const write=req.method==='POST';
 const {db,user,memberships,membership}=await requireAdmin(req,res,action==='me'&&req.method==='GET'?null:profile,{write,owner:action==='membership'});
 if(action==='me'&&req.method==='GET') return res.json({email:user.email,memberships,trackingEnabled:databaseConfig().tracking});
 if(action==='wishes'&&req.method==='GET') {
  const page=wishPage(url),status=url.searchParams.get('status')||null;
  if(status&&!['pending','published','hidden'].includes(status))fail(400,'Invalid status');
  const rows=await wishRpc(db,'invitation_wish_admin_list',{p_actor:user.id,p_profile:profile,p_status:status,p_limit:page.limit+1,p_time:page.time,p_id:page.id});
  return res.json({...pageWishes(rows,page.limit),role:membership.role});
 }
 if(action==='wish-moderate'&&req.method==='POST') {
  if(Object.keys(body).some(k=>!['id','version','status','reason'].includes(k))||!wishUuid.test(body.id)||!Number.isInteger(body.version)||body.version<1||!['pending','published','hidden'].includes(body.status)||typeof body.reason!=='string'||[...body.reason].length>300)fail(400,'Invalid moderation');
  return res.json(await wishRpc(db,'invitation_wish_moderate',{p_actor:user.id,p_profile:profile,p_id:body.id,p_version:body.version,p_status:body.status,p_reason:body.reason}));
 }
 if(action==='recipients'&&req.method==='GET') {
  const page=Math.max(0,Math.min(10000,Number(url.searchParams.get('page'))||0));
  const stage=url.searchParams.get('stage');
  const attendance=url.searchParams.get('attendance');
  const inner=['opened','invitation','completed'].includes(stage)||['yes','maybe','no'].includes(attendance)?'!inner':'';
  let query=db.from('recipients').select(`${recipientFields},recipient_progress${inner}(*)`,{count:'exact'}).eq('profile_id',profile).order('created_at',{ascending:false}).range(page*50,page*50+49);
  if(stage==='unopened')query=query.is('recipient_progress',null);
  if(stage==='invitation')query=query.not('recipient_progress.first_invitation_opened_at','is',null);
  if(stage==='completed')query=query.not('recipient_progress.first_completed_at','is',null);
  if(['yes','maybe','no'].includes(attendance))query=query.eq('recipient_progress.latest_attendance_choice',attendance);
  const search=url.searchParams.get('search')?.trim().slice(0,100);
  if(search) query=query.ilike('name',`%${search.replace(/[%_\\]/g,'')}%`);
  const kind=url.searchParams.get('kind');if(['friend','senior','junior'].includes(kind)) query=query.eq('dialogue_type',kind);
  if(['true','false'].includes(url.searchParams.get('active'))) query=query.eq('active',url.searchParams.get('active')==='true');
  const sent=url.searchParams.get('sent');
  if(sent==='true') query=query.not('sent_at','is',null);
  if(sent==='false') query=query.is('sent_at',null);
  const {data,error,count}=await query;if(error) fail(503,'List unavailable');
  return res.json({rows:data,count,page,role:membership.role});
 }
 if(action==='summary'&&req.method==='GET') {
  const started=performance.now();
  const {data,error}=await db.rpc('invitation_admin_summary',{p_actor:user.id,p_profile:profile});
  if(error)fail(error.code==='42501'?403:503,'Summary unavailable');
  res.setHeader('Server-Timing',`db;dur=${(performance.now()-started).toFixed(1)}`);
  return res.json(data);
 }
 if(action==='custom-inputs'&&req.method==='GET') {
  const fields='event_id,session_id,sequence,received_at,from_node_id,input_node_id,input_text';
  const [named,anonymous]=await Promise.all([
   result(db.from('interaction_events').select(`${fields},recipients(name,code)`).eq('profile_id',profile).eq('type','custom_input').order('received_at',{ascending:false}).limit(100)),
   result(db.from('anonymous_events').select(fields).eq('profile_id',profile).eq('type','custom_input').order('received_at',{ascending:false}).limit(100))
  ]);
  const enrich=async(rows,table)=>{
   const ids=rows.map(e=>e.event_id).filter(Boolean);if(!ids.length)return rows;
   const results=await result(db.from(table).select('details').eq('profile_id',profile).eq('type','input_result').in('details->>inputEventId',ids));
   const byId=new Map(results.map(e=>[e.details.inputEventId,e.details]));return rows.map(e=>({...e,result:byId.get(e.event_id)||null}));
  };
  const [namedRows,anonymousRows]=await Promise.all([enrich(named,'interaction_events'),enrich(anonymous,'anonymous_events')]);
  return res.json({rows:[...namedRows.map(e=>({...e,source:'recipient'})),...anonymousRows.map(e=>({...e,source:'default'}))].sort((a,b)=>b.received_at.localeCompare(a.received_at)).slice(0,100)});
 }
 if(action==='default-visitors'&&req.method==='GET') {
  const page=Math.max(0,Math.min(10000,Number(url.searchParams.get('page'))||0));
  const since=new Date(Date.now()-90*24*60*60*1000).toISOString();
  const {data,error,count}=await db.from('anonymous_sessions')
   .select('id,viewer_name,viewer_relation,flow_revision,started_at,last_seen_at,current_node_id,completed,latest_attendance_choice',{count:'exact'})
   .eq('profile_id',profile).not('viewer_relation','is',null).gte('started_at',since)
   .order('started_at',{ascending:false}).order('id',{ascending:false}).range(page*50,page*50+49);
  if(error)fail(503,'Default visitor list unavailable');
  return res.json({rows:data,count,page,retentionDays:90});
 }
 if(action==='session-detail'&&req.method==='GET') {
  const session=url.searchParams.get('sessionId'),source=url.searchParams.get('source');
  if(!/^[0-9a-f-]{36}$/i.test(session)||!['default','recipient'].includes(source))fail(400,'Invalid session');
  const offset=Math.max(0,Math.min(100000,Number(url.searchParams.get('offset'))||0));
  const events=await result(db.from(source==='default'?'anonymous_events':'interaction_events').select('*').eq('profile_id',profile).eq('session_id',session).order('sequence',{ascending:true}).range(offset,offset+99));
  return res.json({events});
 }
 if(action==='detail'&&req.method==='GET') {
  const id=url.searchParams.get('id');
  const recipient=await result(db.from('recipients').select(`${recipientFields},recipient_progress(*)`).eq('profile_id',profile).eq('id',id).maybeSingle());
  if(!recipient) fail(404,'Recipient not found');
  const offset=Math.max(0,Number(url.searchParams.get('offset'))||0);
  const events=await result(db.from('interaction_events').select('*').eq('profile_id',profile).eq('recipient_id',id).order('received_at',{ascending:false}).range(offset,offset+99));
  const sessions=await result(db.from('visit_sessions').select('id,flow_revision,current_node_id,started_at,last_seen_at,completed,started_from_beginning').eq('profile_id',profile).eq('recipient_id',id).order('started_at',{ascending:false}).limit(100));
  return res.json({recipient,events,sessions});
 }
 if(action==='sent'&&req.method==='POST') {
  if(typeof body.id!=='string'||!/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(body.id)||typeof body.sent!=='boolean'||!Number.isInteger(body.version)||body.version<1)fail(400,'Invalid sent marker');
  const {data,error}=await db.rpc('invitation_mark_sent',{p_actor:user.id,p_profile:profile,p_id:body.id,p_sent:body.sent,p_version:body.version});
  if(error)fail(/version conflict/.test(error.message)?409:error.code==='P0002'?404:400,'Update rejected; reload to check the current version');
  return res.json({row:data});
 }
 if(action==='save'&&req.method==='POST') {
  const row=validateRecipient(body);
  const {data,error}=await db.rpc('invitation_save_recipients',{p_actor:user.id,p_profile:profile,p_rows:[row]});
  if(error) fail(error.code==='40001'||error.code==='23505'||/version conflict/.test(error.message)?409:400,'Update rejected; reload to check the current version');
  return res.json({row:data[0]});
 }
 if(action==='import-preview'&&req.method==='POST') {
  const existing=[];for(let start=0;;start+=500) {const rows=await result(db.from('recipients').select(recipientFields).eq('profile_id',profile).order('id').range(start,start+499));existing.push(...rows);if(rows.length<500)break;}
  const diff=importDiff(body.rows,existing);
  const plan={actor:user.id,profile,expires:Date.now()+600000,rows:diff.changes.map(c=>c.after)};
  return res.json({...diff,plan,signature:signPlan(plan,databaseConfig().secretKey)});
 }
 if(action==='import-apply'&&req.method==='POST') {
  const {plan,signature}=body;
  if(!plan||plan.actor!==user.id||plan.profile!==profile||plan.expires<Date.now()||!verifyPlan(plan,signature,databaseConfig().secretKey)) fail(400,'Import preview expired or changed');
  const rows=plan.rows.map(row=>validateRecipient(row));
  if(!rows.length) return res.json({count:0});
  const {error}=await db.rpc('invitation_save_recipients',{p_actor:user.id,p_profile:profile,p_rows:rows});
  if(error) fail(409,'Import conflict; generate a new preview');return res.json({count:rows.length});
 }
 if(action==='audit'&&req.method==='GET') {
  const offset=Math.max(0,Number(url.searchParams.get('offset'))||0);
  return res.json({rows:await result(db.from('admin_audit_events').select('*').eq('profile_id',profile).order('created_at',{ascending:false}).range(offset,offset+99))});
 }
 if(action==='membership'&&req.method==='POST') {
  // Scope/membership checks are repeated by a DB transaction RPC (phase 24).
  if(!['owner','editor','viewer','none'].includes(body.role)||typeof body.userId!=='string') fail(400,'Invalid membership');
  const {data,error}=await db.rpc('invitation_set_membership',{p_actor:user.id,p_profile:profile,p_user:body.userId,p_role:body.role});
  if(error) fail(400,'Membership update rejected');return res.json({ok:true,data});
 }
 fail(404,'Unknown admin action');
});
