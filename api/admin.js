import { endpoint, sameOrigin, bodyJson, rateLimit, fail, cookies } from '../server/http.js';
import { supabaseClient, result, databaseConfig } from '../server/supabase.js';
import { requireAdmin, setAdminCookies } from '../server/admin-auth.js';
import { orderedAdminMemberships } from '../server/admin-preference.js';
import { validateRecipient, importDiff, signPlan, verifyPlan } from '../server/recipient-import.js';
import { wishPage,pageWishes,wishRpc } from '../server/wishes.js';
import { wishUuid } from '../src/guestbook-contract.js';
import { recipientTokens } from '../server/recipients.js';
import { defaultContext, defaultVisitorContext, prepareFlow } from '../src/dialogue/personalization.js';
import { historicalDialogue } from '../server/dialogue-history.js';
import { createHmac } from 'node:crypto';
import { normalizeWish } from '../src/guestbook-contract.js';
import { wishDisplayTimestamp } from '../src/admin/wish-time.js';
import { adminPageSize } from '../src/admin-pagination.js';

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
 if(action==='wish-create'&&req.method==='POST') {
  if(Object.keys(body).some(k=>!['message','anonymous','displayName','color','clientNonce','displayDate','displayTime'].includes(k))||!wishUuid.test(body.clientNonce))fail(400,'Invalid wish');
  let value;try{value=normalizeWish(body);}catch{fail(400,'Lời chúc cần 2–500 ký tự, tối đa 8 dòng; tên ký cần 1–80 ký tự.');}
  let createdAt;try{createdAt=wishDisplayTimestamp(body.displayDate,body.displayTime);}catch(error){fail(400,error.message);}
  const hash=createHmac('sha256',databaseConfig().secretKey).update(`admin-wish:${user.id}:${profile}:${body.clientNonce}`).digest('hex');
  return res.json(await wishRpc(db,createdAt?'invitation_wish_admin_create_at':'invitation_wish_admin_create',{p_actor:user.id,p_profile:profile,p_nonce:body.clientNonce,p_hash:hash,p_message:value.message,p_anonymous:value.anonymous,p_name:value.displayName,p_color:value.color,...(createdAt?{p_created_at:createdAt}:{})}));
 }
 if(action==='recipients'&&req.method==='GET') {
  const page=Math.floor(Math.max(0,Math.min(10000,Number(url.searchParams.get('page'))||0)));
  const pageSize=adminPageSize(url.searchParams.get('pageSize'));
  const stage=url.searchParams.get('stage');
  const attendance=url.searchParams.get('attendance');
  const inner=['opened','invitation','completed'].includes(stage)||['yes','maybe','no'].includes(attendance)?'!inner':'';
  const combined=url.searchParams.get('combined')==='true';
  const source=url.searchParams.get('source')||'';
  let visitors=[],visitorCount=0;
  if(combined&&source!=='recipient'&&!['true','false'].includes(url.searchParams.get('active'))&&!['true','false'].includes(url.searchParams.get('sent'))&&stage!=='unopened') {
   let visitorsQuery=db.from('anonymous_sessions').select('id,viewer_name,viewer_relation,started_at,last_seen_at,invitation_opened,completed,latest_attendance_choice',{count:'exact'}).eq('profile_id',profile).not('viewer_relation','is',null).gte('started_at',new Date(Date.now()-90*86400000).toISOString()).order('started_at',{ascending:false}).order('id',{ascending:false}).range(page*pageSize,page*pageSize+pageSize-1);
   const term=url.searchParams.get('search')?.trim().slice(0,100)?.replace(/[%_\\]/g,'');if(term)visitorsQuery=visitorsQuery.ilike('viewer_name',`%${term}%`);
   const group=url.searchParams.get('kind');if(group==='friend')visitorsQuery=visitorsQuery.eq('viewer_relation','ban');if(group==='junior')visitorsQuery=visitorsQuery.eq('viewer_relation','em');if(group==='senior')visitorsQuery=visitorsQuery.in('viewer_relation',['anh','chi','thay']);
   if(stage==='invitation')visitorsQuery=visitorsQuery.eq('invitation_opened',true);if(stage==='completed')visitorsQuery=visitorsQuery.eq('completed',true);
   if(['yes','maybe','no'].includes(attendance))visitorsQuery=visitorsQuery.eq('latest_attendance_choice',attendance);
   const response=await visitorsQuery;
   if(response.status===416&&response.error?.code==='PGRST103') {
    // supabase-js does not expose Content-Range counts on non-2xx responses.
    // Reuse every filter on a valid first range to recover the exact total.
    const first=await visitorsQuery.range(0,pageSize-1);
    if(first.error||!Number.isInteger(first.count)||page*pageSize<first.count)fail(503,'List unavailable');
    visitorCount=first.count;
   } else {
    if(response.error)fail(503,'List unavailable');
    visitors=response.data||[];visitorCount=response.count??0;
   }
  }
  if(combined&&source==='default')return res.json({combined:true,rows:visitors.map(row=>({...row,source:'default'})),count:visitorCount,page,pageSize,role:membership.role});
  const recipientOffset=combined?Math.max(0,page*pageSize-visitorCount):page*pageSize;
  let query=db.from('recipients').select(`${recipientFields},recipient_progress${inner}(*)`,{count:'exact'}).eq('profile_id',profile).order('created_at',{ascending:false}).order('id',{ascending:false}).range(recipientOffset,recipientOffset+pageSize-1);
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
  if(!combined)return res.json({rows:data,count,page,pageSize,role:membership.role});
  const recipientRows=source==='default'?[]:data.slice(0,pageSize-visitors.length);
  return res.json({combined:true,rows:[...visitors.map(row=>({...row,source:'default'})),...recipientRows],count:visitorCount+(source==='default'?0:count),page,pageSize,role:membership.role});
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
  const [events,visit]=await Promise.all([
   result(db.from(source==='default'?'anonymous_events':'interaction_events').select('*').eq('profile_id',profile).eq('session_id',session).order('sequence',{ascending:true}).range(offset,offset+99)),
   result(db.from(source==='default'?'anonymous_sessions':'visit_sessions').select(source==='default'?'flow_revision,viewer_name,viewer_relation,started_at,started_from_beginning,current_node_id':'flow_revision,recipient_id,started_at,started_from_beginning,current_node_id').eq('profile_id',profile).eq('id',session).maybeSingle())
  ]);
  let flow=null,context=null;
  if(visit){
   if(source==='default')context=visit.viewer_name&&visit.viewer_relation?defaultVisitorContext(profile,{name:visit.viewer_name,relation:visit.viewer_relation}):defaultContext(profile);
   else {
    const recipient=await result(db.from('recipients').select('name,self,address,recipient_self,recipient_address,dialogue_type').eq('profile_id',profile).eq('id',visit.recipient_id).maybeSingle());
    if(recipient)context={profileId:profile,dialogueType:recipient.dialogue_type,tokens:recipientTokens(recipient)};
   }
   if(context)try{
    const historical=historicalDialogue(profile,visit.flow_revision);
    if(!historical)throw Error('Unknown revision');
    const template=historical.template,prepared=prepareFlow(template,{...context,dialogueType:template.dialogueType});
    if(prepared.contentRevision===visit.flow_revision){
     const ceremonies=historical.ceremonies;
     const resolve=text=>typeof text==='string'?text.replace(/\{\{ceremonies\.([\w-]+)\.(date|guestArrivalTime|ceremonyStartTime)\}\}/g,(_,id,field)=>{const value=ceremonies.find(c=>c.id===id)?.[field];return value?(field==='date'?new Intl.DateTimeFormat('vi-VN',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'UTC'}).format(new Date(`${value}T00:00:00Z`)):value):'[thông tin không còn]';}):text;
     flow={startNodeId:prepared.startNodeId,nodes:prepared.nodes.map(n=>({id:n.id,text:resolve(n.text),prompt:resolve(n.prompt),sourceNodeId:n.sourceNodeId,variants:n.variants?.map(v=>({id:v.id,text:resolve(v.text)})),options:n.options?.map(o=>({id:o.id,label:o.label}))}))};
    }
   }catch{/* Older or incomplete contexts cannot safely reconstruct dialogue. */}
  }
  const initialNodeId=visit?.started_from_beginning?flow?.startNodeId:events[0]?.from_node_id||visit?.current_node_id;
  const initialNode=flow?.nodes.find(n=>n.id===initialNodeId);
  const initialEvent=offset===0&&visit?.started_at&&initialNode&&!initialNode.variants?.length?{type:'node_view',node_id:initialNodeId,received_at:visit.started_at,initial:true}:null;
  return res.json({historyVersion:2,events,flow,initialEvent,personalizationCurrent:source==='recipient'});
 }
 if(action==='detail'&&req.method==='GET') {
  const id=url.searchParams.get('id');
  const recipient=await result(db.from('recipients').select(`${recipientFields},recipient_progress(*)`).eq('profile_id',profile).eq('id',id).maybeSingle());
  if(!recipient) fail(404,'Recipient not found');
  const offset=Math.max(0,Number(url.searchParams.get('offset'))||0);
  const events=await result(db.from('interaction_events').select('*').eq('profile_id',profile).eq('recipient_id',id).order('received_at',{ascending:false}).range(offset,offset+99));
  const sessions=await result(db.from('visit_sessions').select('id,flow_revision,current_node_id,started_at,last_seen_at,completed,invitation_opened,started_from_beginning,last_sequence').eq('profile_id',profile).eq('recipient_id',id).order('started_at',{ascending:false}).limit(100));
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
  const rows=await result(db.from('admin_audit_events').select('*').eq('profile_id',profile).order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+99));
  const actorIds=[...new Set(rows.flatMap(r=>[r.actor_id,...(r.action==='membership'&&r.changes?.user_id?[r.changes.user_id]:[])]).filter(Boolean))];
  const emails=new Map([[user.id,user.email]]);
  for(let i=0;i<actorIds.length;i+=5)await Promise.all(actorIds.slice(i,i+5).filter(id=>!emails.has(id)).map(async id=>{const {data}=await db.auth.admin.getUserById(id);emails.set(id,data?.user?.email||null);}));
  const ids=[...new Set(rows.map(r=>r.recipient_id).filter(Boolean))],wishIds=[...new Set(rows.filter(r=>r.action==='wish_moderate').map(r=>r.changes?.wishId).filter(Boolean))];
  const [recipients,wishes]=await Promise.all([ids.length?result(db.from('recipients').select('id,name').eq('profile_id',profile).in('id',ids)):[],wishIds.length?result(db.from('graduation_wishes').select('id,message').eq('profile_id',profile).in('id',wishIds)):[]]);
  const names=new Map(recipients.map(r=>[r.id,r.name])),messages=new Map(wishes.map(w=>[w.id,w.message]));
  return res.json({rows:rows.map(r=>({...r,actor_email:emails.get(r.actor_id),target_email:emails.get(r.changes?.user_id),recipient_name:names.get(r.recipient_id),wish_message:messages.get(r.changes?.wishId)}))});
 }
 if(action==='membership'&&req.method==='POST') {
  // Scope/membership checks are repeated by a DB transaction RPC (phase 24).
  if(!['owner','editor','viewer','none'].includes(body.role)||typeof body.userId!=='string') fail(400,'Invalid membership');
  const {data,error}=await db.rpc('invitation_set_membership',{p_actor:user.id,p_profile:profile,p_user:body.userId,p_role:body.role});
  if(error) fail(400,'Membership update rejected');return res.json({ok:true,data});
 }
 fail(404,'Unknown admin action');
});
