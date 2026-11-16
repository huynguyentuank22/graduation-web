import { supabaseClient, result } from './supabase.js';
import { cookies, fail } from './http.js';
import { orderedAdminMemberships } from './admin-preference.js';

export function setAdminCookies(req,res,session) {
 const secure=process.env.VERCEL||req.headers.origin?.startsWith('https:')?'; Secure':'';
 const suffix=`; HttpOnly; SameSite=Strict; Path=/api${secure}`;
 res.setHeader('Set-Cookie',[
  `grad_admin_access=${session?.access_token||''}${suffix}; Max-Age=${session?Math.min(session.expires_in||3600,3600):0}`,
  `grad_admin_refresh=${session?.refresh_token||''}${suffix}; Max-Age=${session?604800:0}`,
 ]);
}
export async function requireAdmin(req,res,profile,{write=false,owner=false}={}) {
 const jar=cookies(req),auth=supabaseClient({auth:true});
 let access=jar.grad_admin_access;
 let user;
 if(access) {const response=await auth.auth.getUser(access);user=response.data?.user;}
 // Refresh requires the same-origin header even on an authenticated GET.
 if(!user&&jar.grad_admin_refresh&&req.headers['x-admin-request']==='1') {
  const refreshed=await auth.auth.refreshSession({refresh_token:jar.grad_admin_refresh});
  if(refreshed.data?.session) {setAdminCookies(req,res,refreshed.data.session);access=refreshed.data.session.access_token;user=(await auth.auth.getUser(access)).data?.user;}
 }
 if(!user) fail(401,'Please sign in');
 const db=supabaseClient();
 const memberships=orderedAdminMemberships(await result(db.from('admin_memberships').select('profile_id,role').eq('user_id',user.id)),user);
 const membership=memberships.find(x=>x.profile_id===profile);
 if(!memberships.length||(profile&&(!membership||(write&&membership.role==='viewer')||(owner&&membership.role!=='owner')))) fail(403,'Profile access denied');
 return {db,user,membership,memberships};
}
