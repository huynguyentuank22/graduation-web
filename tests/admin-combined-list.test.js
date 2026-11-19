import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/admin.js';

test('combined list paginates distinct default visits and recipient links with scoped filters',async()=>{
 const originalFetch=globalThis.fetch,keys=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY'];
 const old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_PUBLISHABLE_KEY:'fixture',SUPABASE_SECRET_KEY:'fixture'});
 let calls=[],denied=false,large=false;
 globalThis.fetch=async(input,options)=>{
  const url=new URL(input);calls.push(url);
  if(url.pathname==='/auth/v1/user')return Response.json({id:'11111111-1111-4111-8111-111111111111'});
  if(url.pathname.endsWith('/admin_memberships'))return Response.json(denied?[]:[{profile_id:'lina',role:'viewer'}]);
  assert.equal(url.searchParams.get('profile_id'),'eq.lina');
  if(large){
   const visitors=url.pathname.endsWith('/anonymous_sessions'),count=visitors?27:41,offset=Number(url.searchParams.get('offset')||0),limit=Number(url.searchParams.get('limit'));
   assert.ok([25,50,100,125,150].includes(limit));
   if(offset>=count)return Response.json({code:'PGRST103',message:'Requested range not satisfiable',details:`An offset of ${offset} was requested, but there are only ${count} rows.`,hint:null},{status:416,headers:{'content-range':`*/${count}`}});
   const all=Array.from({length:count},(_,i)=>({id:`${visitors?'visit':'recipient'}-${i}`,name:'QA',viewer_name:'QA',viewer_relation:'em'})),rows=all.slice(offset,offset+limit);
   return Response.json(rows,{headers:{'content-range':rows.length?`${offset}-${offset+rows.length-1}/${count}`:`*/${count}`}});
  }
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
  large=true;
  for(const size of [25,50,100,125,150]){
   const ids=[];
   for(let page=0;page*size<68;page++){
    const result=await request(`&pageSize=${size}&page=${page}`);assert.equal(result.body.pageSize,size);assert.equal(result.body.count,68);
    assert.equal(result.body.rows.length,Math.min(size,68-page*size));ids.push(...result.body.rows.map(row=>row.id));
   }
   assert.deepEqual(ids,[...Array.from({length:27},(_,i)=>`visit-${i}`),...Array.from({length:41},(_,i)=>`recipient-${i}`)],'no gaps or duplicates where sources meet');
  }
  res=await request('');assert.equal(res.body.pageSize,25);assert.equal(res.body.rows.length,25);
  res=await request('&pageSize=9999');assert.equal(res.body.pageSize,25);assert.equal(res.body.rows.length,25);
  res=await request('&source=recipient&page=1&pageSize=25');assert.equal(res.body.rows[0].id,'recipient-25');assert.equal(res.body.rows.length,16);
  res=await request('&source=default&page=1&pageSize=25');assert.deepEqual(res.body.rows.map(row=>row.id),['visit-25','visit-26']);
  calls=[];denied=true;res=await request('');assert.equal(res.statusCode,403);assert.ok(!calls.some(u=>u.pathname.endsWith('/anonymous_sessions')));
 }finally{globalThis.fetch=originalFetch;for(const k of keys)old[k]===undefined?delete process.env[k]:process.env[k]=old[k];}
});
