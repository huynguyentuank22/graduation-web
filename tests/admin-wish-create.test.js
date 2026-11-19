import test from 'node:test';
import assert from 'node:assert/strict';
import handler from '../api/admin.js';

test('admin wish creation validates input and derives actor/profile under current permissions',async()=>{
 const originalFetch=globalThis.fetch,keys=['SUPABASE_URL','SUPABASE_PUBLISHABLE_KEY','SUPABASE_SECRET_KEY'],old=Object.fromEntries(keys.map(k=>[k,process.env[k]]));
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_PUBLISHABLE_KEY:'fixture',SUPABASE_SECRET_KEY:'fixture'});
 const actor='11111111-1111-4111-8111-111111111111';let role='editor',calls=[];
 globalThis.fetch=async(input,options)=>{const path=new URL(input).pathname;if(path==='/auth/v1/user')return Response.json({id:actor});if(path.endsWith('admin_memberships'))return Response.json([{profile_id:'lina',role}]);assert.ok(['/rest/v1/rpc/invitation_wish_admin_create','/rest/v1/rpc/invitation_wish_admin_create_at'].includes(path));const body=JSON.parse(options.body);calls.push(body);assert.equal(body.p_actor,actor);assert.equal(body.p_profile,'lina');assert.equal(body.p_name,null);assert.match(body.p_hash,/^[a-f0-9]{64}$/);return Response.json({id:'22222222-2222-4222-8222-222222222222',status:'published'});};
 const valid={message:'Chúc mừng!',anonymous:true,color:'blue',clientNonce:'33333333-3333-4333-8333-333333333333'};
 const request=async body=>{const res={setHeader(){},status(code){this.statusCode=code;return this;},json(data){this.body=data;}};await handler({method:'POST',url:'/api/admin?action=wish-create&profile=lina',headers:{cookie:'grad_admin_access=fixture',host:'test.local',origin:'https://test.local','content-type':'application/json','x-admin-request':'1'},socket:{remoteAddress:'127.0.0.1'},body},res);return res;};
 try{assert.equal((await request(valid)).body.status,'published');const hash=calls[0].p_hash;await request(valid);assert.equal(calls[1].p_hash,hash);await request({...valid,displayDate:'17/11/26',displayTime:'09:30'});assert.equal(calls.at(-1).p_created_at,'2026-11-17T02:30:00.000Z');assert.equal((await request({...valid,displayDate:'31/02/26',displayTime:'09:30'})).statusCode,400);assert.equal((await request({...valid,message:'x'})).statusCode,400);assert.equal((await request({...valid,actor_id:actor})).statusCode,400);role='viewer';const before=calls.length;assert.equal((await request(valid)).statusCode,403);assert.equal(calls.length,before);}finally{globalThis.fetch=originalFetch;for(const k of keys)old[k]===undefined?delete process.env[k]:process.env[k]=old[k];}
});
