import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/admin.js';

test('combined list paginates distinct default visits and recipient links with scoped filters',async()=>{
 const originalFetch=globalThis.fetch,keys=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY'];
 const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_PUBLISHABLE_KEY:'fixture',SUPABASE_SECRET_KEY:'fixture'});
 let calls=[],denied=false;
 globalThis.fetch=async(input,options)=>{
  const url=new URL(input);calls.push(url);
  if(url.pathname==='/auth/v1/user')return Response.json({id:'11111111-1111-4111-8111-111111111111'});
  if(url.pathname.endsWith('/admin_memberships'))return Response.json(denied?[]:[{profile_id:'lina',role:'viewer'}]);
  assert.equal(url.searchParams.get('profile_id'),'eq.lina');
  if(url.pathname.endsWith('/anonymous_sessions'))return Response.json([{id:'visit',viewer_name:'An',viewer_relation:'em'}],{headers:{'content-range':'0-0/1'}});
  if(url.pathname.endsWith('/recipients'))return Response.json([{id:'recipient',name:'Binh'}],{headers:{'content-range':'0-0/1'}});
  throw Error(url.pathname);
 };
 const request=async query=>{const res={setHeader(){},status(code){this.statusCode=code;return this;},json(data){this.body=data;}};await handler({method:'GET',url:'/api/admin?action=recipients&profile=lina&combined=true'+query,headers:{cookie:'grad_admin_access=fixture','x-admin-request':'1'}},res);return res;};
 try{
  let res=await request('&kind=junior');assert.equal(res.body.count,2);assert.deepEqual(res.body.rows.map(r=>r.id),['visit','recipient']);assert.equal(res.body.rows[0].source,'default');
  assert.ok(calls.find(u=>u.pathname.endsWith('/anonymous_sessions')).searchParams.getAll('viewer_relation').includes('eq.em'));
  calls=[];res=await request('&sent=true');assert.equal(res.body.count,1);assert.ok(!calls.some(u=>u.pathname.endsWith('/anonymous_sessions')));
  calls=[];res=await request('&source=default');assert.equal(res.body.count,1);assert.equal(res.body.rows.length,1);
  calls=[];denied=true;res=await request('');assert.equal(res.statusCode,403);assert.ok(!calls.some(u=>u.pathname.endsWith('/anonymous_sessions')));
 }finally{globalThis.fetch=originalFetch;for(const k of keys)old[k]===undefined?delete process.env[k]:process.env[k]=old[k];}
});
