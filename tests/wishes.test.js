import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID,randomBytes } from 'node:crypto';
import handler from '../api/wishes.js';
import { normalizeWish,wishPrefill } from '../src/guestbook-contract.js';
import { wishCursor,pageWishes } from '../server/wishes.js';

test('wish Unicode/line/name validation and private prefill',()=>{
 assert.equal(normalizeWish({message:' e\u0301!\r\nOK ',anonymous:true,displayName:'private'}).message,'é!\nOK');
 assert.equal(normalizeWish({message:'👍'.repeat(500),anonymous:true}).displayName,null);
 for(const message of ['x','👍'.repeat(501),Array(9).fill('ok').join('\n'),'ab\u0000'])assert.throws(()=>normalizeWish({message,anonymous:true}));
 assert.equal(normalizeWish({message:'OK',anonymous:false,displayName:'A\nB\tC'}).displayName,'A B C');
 assert.throws(()=>normalizeWish({message:'OK',anonymous:false,displayName:'A'.repeat(81)}));
 assert.equal(wishPrefill({recipientKey:'default',tokens:{name:'bạn'}}),'');
 assert.equal(wishPrefill({recipientKey:'test',tokens:{name:'chị Linh'}}),'chị Linh');
 assert.equal(wishPrefill({recipientKey:'test',tokens:{name:'Bạn'}}),'');
 for(const color of ['blue','red','purple','yellow','pink'])assert.equal(normalizeWish({message:'OK',anonymous:true,color}).color,color);
 assert.throws(()=>normalizeWish({message:'OK',anonymous:true,color:'invalid'}));
 const rows=Array.from({length:13},()=>({id:randomUUID(),createdAt:'2026-11-17T00:00:00.123456+00:00'}));
 const page=pageWishes(rows,12);assert.equal(page.items.length,12);assert.equal(wishCursor(page.nextCursor).id,rows[11].id);
 for(const value of ['[]','nope','a'.repeat(221),Buffer.from(JSON.stringify(['bad',randomUUID()])).toString('base64url')])assert.throws(()=>wishCursor(value));
});

test('guest API strict fields, 413, origin, service scope/hash and DTO',async()=>{
 const originalFetch=globalThis.fetch,env={...process.env};
 Object.assign(process.env,{SUPABASE_URL:'https://supabase.invalid',SUPABASE_SECRET_KEY:'fixture-secret',INVITATION_PROFILE:'lina'});delete process.env.VERCEL;
 const calls=[];let dbError=null;
 globalThis.fetch=async(url,options)=>{const parsed=new URL(url),name=parsed.pathname.split('/').at(-1);if(name==='recipients'){assert.equal(parsed.searchParams.get('profile_id'),'eq.lina');return Response.json({code:'qa-guest',name:'Tên từ DB',self:'chị',address:'em',recipient_self:'em',recipient_address:'chị',dialogue_type:'junior'});}const body=JSON.parse(options.body);calls.push({name,body});assert.equal(body.p_profile,'lina');assert.ok(!JSON.stringify(body).includes(editToken));return dbError?Response.json({code:dbError,message:'test'},{status:400}):Response.json(name==='invitation_wish_list'?[]:{id:randomUUID(),status:'pending',version:1});};
 const editToken=randomBytes(32).toString('base64url');
 const valid={message:'Chúc mừng!',anonymous:true,displayName:'DO NOT SAVE',editToken,clientNonce:randomUUID(),honeypot:''};
 const req=async(method='POST',body=valid,headers={},query='')=>{const res={statusCode:200,setHeader(){},status(n){this.statusCode=n;return this;},json(b){this.body=b;}};await handler({method,url:'/api/wishes'+query,headers:{host:'test.local',origin:'https://test.local','content-type':'application/json',...headers},socket:{remoteAddress:'127.0.0.1'},body},res);return res;};
 try{
  assert.equal((await req()).statusCode,200);assert.equal(calls.at(-1).body.p_name,null);assert.match(calls.at(-1).body.p_hash,/^[a-f0-9]{64}$/);
  assert.equal((await req('POST',{...valid,sender:{code:'default',name:'An',relation:'em'}})).statusCode,200);assert.equal(calls.at(-1).name,'invitation_wish_create_with_sender');assert.deepEqual(calls.at(-1).body.p_sender,{source:'default',name:'An',relation:'em'});
  assert.equal((await req('POST',{...valid,sender:{code:'default',name:'',relation:'em'}})).statusCode,400);
  assert.equal((await req('POST',{...valid,sender:{code:'qa-guest',name:'Tên client không đáng tin'}})).statusCode,200);assert.deepEqual(calls.at(-1).body.p_sender,{source:'recipient',name:'Tên từ DB',recipientCode:'qa-guest',relation:'em'});
  assert.equal((await req('POST',valid,{origin:'https://other.local'})).statusCode,403);
  assert.equal((await req('POST',{...valid,profile:'huy'})).statusCode,400);
  assert.equal((await req('POST',{...valid,editToken:[editToken]})).statusCode,400);
  assert.equal((await req('POST',{...valid,message:'x'.repeat(9000)})).statusCode,413);
  assert.equal((await req('POST','{')).statusCode,400);
  assert.equal((await req('POST',{...valid,honeypot:'bot'})).statusCode,400);
  assert.equal((await req('GET',undefined,{},'?cursor=invalid')).statusCode,400);
  assert.equal((await req('GET',undefined,{},'?limit=31')).statusCode,400);
  assert.deepEqual((await req('GET')).body,{items:[],nextCursor:null});
  for(const [code,status] of [['PT409',409],['40001',409],['P0429',429],['42501',403],['P0002',404],['XX000',503]]){dbError=code;assert.equal((await req()).statusCode,status);}
 }finally{globalThis.fetch=originalFetch;for(const k of ['SUPABASE_URL','SUPABASE_SECRET_KEY','INVITATION_PROFILE','VERCEL']){if(env[k]===undefined)delete process.env[k];else process.env[k]=env[k];}}
});
