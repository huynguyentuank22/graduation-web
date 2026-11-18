import { createHash, createHmac } from 'node:crypto';
import { databaseConfig } from './supabase.js';
import { fail } from './http.js';
import { wishUuid, wishToken, normalizeWish } from '../src/guestbook-contract.js';

export const wishesEnabled = () => process.env.INVITATION_WISHES_ENABLED !== 'false';
export const wishHash = token => createHash('sha256').update(token).digest('hex');
export function wishSource(req) {
  // Vercel overwrites x-forwarded-for. Local development trusts the socket only.
  const source = process.env.VERCEL ? req.headers['x-forwarded-for']?.split(',')[0]?.trim() : req.socket?.remoteAddress;
  const secret = process.env.WISH_RATE_SECRET || databaseConfig().secretKey;
  if (!source || !secret) fail(503, 'Guestbook unavailable');
  return createHmac('sha256', secret).update(`guestbook-rate-v1:${Math.floor(Date.now()/86400000)}:${source}`).digest('hex');
}
export function wishCursor(value) {
  if (!value) return {time:null,id:null};
  try {
    if (value.length > 220 || !/^[\w-]+$/.test(value)) throw Error();
    const [time,id] = JSON.parse(Buffer.from(value,'base64url').toString('utf8'));
    if (!wishUuid.test(id) || typeof time !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?(?:Z|\+00:00)$/.test(time) || !Number.isFinite(Date.parse(time))) throw Error();
    return {time,id};
  } catch { fail(400,'Invalid cursor'); }
}
export function wishPage(url) {
  const raw=url.searchParams.get('limit');
  const limit=raw===null?12:Number(raw);
  if(!Number.isInteger(limit)||limit<1||limit>30)fail(400,'Invalid limit');
  return {limit,...wishCursor(url.searchParams.get('cursor'))};
}
export function pageWishes(rows,limit) {
  const more=rows.length>limit,items=rows.slice(0,limit),last=items.at(-1);
  return {items,nextCursor:more?Buffer.from(JSON.stringify([last.createdAt,last.id])).toString('base64url'):null};
}
export function wishBody(req,action) {
  if(req.headers['content-type']?.split(';')[0]!=='application/json')fail(415,'JSON required');
  if(Number(req.headers['content-length'])>8192)fail(413,'Body too large');
  let body;try{body=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{fail(400,'Invalid JSON');}
  if(!body||Array.isArray(body)||typeof body!=='object')fail(400,'Invalid body');
  if(Buffer.byteLength(JSON.stringify(body))>8192)fail(413,'Body too large');
  const fields=action==='mine'?['id','editToken']:['message','anonymous','displayName','color','honeypot','editToken',...(action==='create'?['clientNonce','sender']:['id','version'])];
  if(Object.keys(body).some(k=>!fields.includes(k))||typeof body.editToken!=='string'||!wishToken.test(body.editToken))fail(400,'Invalid fields');
  if(action!=='create'&&(typeof body.id!=='string'||!wishUuid.test(body.id)))fail(400,'Invalid id');
  if(action==='create'&&(typeof body.clientNonce!=='string'||!wishUuid.test(body.clientNonce)))fail(400,'Invalid nonce');
  if(action==='edit'&&(!Number.isInteger(body.version)||body.version<1))fail(400,'Invalid version');
  if(action!=='mine'){
    if(body.honeypot!=='')fail(400,'Invalid submission');
    try{Object.assign(body,normalizeWish(body));}catch{fail(400,'Invalid wish: 2–500 characters, at most 8 lines; signed name 1–80 characters');}
  }
  return body;
}
export async function wishRpc(db,name,args) {
  // A business 40001 is an optimistic conflict, not a transient DB transaction.
  // SDK automatic retries would repeat it until timeout and turn a useful 409 into 503.
  const {data,error}=await db.rpc(name,args).retry(false);
  if(error)fail(error.code==='42501'?403:error.code==='P0002'?404:['PT409','40001','23505'].includes(error.code)?409:error.code==='P0429'?429:error.code==='22023'||error.code==='23514'?400:503,'Guestbook request rejected');
  return data;
}
