import { timingSafeEqual } from 'node:crypto';

export const profileId=()=>process.env.INVITATION_PROFILE||'huy';
export function fail(status,message) {throw Object.assign(Error(message),{status});}
export function privateResponse(res) {
  res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');
}
export function sameOrigin(req) {
  const host=req.headers.host;
  let origin;try {origin=new URL(req.headers.origin);} catch {fail(403,'Origin required');}
  if(origin.host!==host||!['https:','http:'].includes(origin.protocol)) fail(403,'Invalid origin');
  if(process.env.VERCEL&&origin.protocol!=='https:') fail(403,'HTTPS required');
}
export function bodyJson(req,max=64000) {
  if(req.headers['content-type']?.split(';')[0]!=='application/json') fail(415,'JSON required');
  let value;try {value=typeof req.body==='string'?JSON.parse(req.body):req.body;} catch {fail(400,'Invalid JSON');}
  if(!value||Array.isArray(value)||typeof value!=='object'||Buffer.byteLength(JSON.stringify(value))>max) fail(400,'Invalid body');
  return value;
}
export function cookies(req) {
  return Object.fromEntries((req.headers.cookie||'').split(';').map(x=>x.trim().split(/=(.*)/s).slice(0,2)).filter(x=>x.length===2));
}
export function secureEqual(a,b) {
  return typeof a==='string'&&typeof b==='string'&&a.length===b.length&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
}
const limits=new Map();
export function rateLimit(req,bucket,maximum=60) {
  const now=Date.now();
  for(const [key,item] of limits) if(item.until<now) limits.delete(key);
  const ip=req.headers['x-forwarded-for']?.split(',')[0]||req.socket?.remoteAddress||'local';
  const key=`${bucket}:${ip}`,item=limits.get(key)||{count:0,until:now+60000};
  item.count++;limits.set(key,item);if(item.count>maximum) fail(429,'Try again later');
}
export function endpoint(fn) {
  return async(req,res)=>{privateResponse(res);try{await fn(req,res);}catch(error){const status=error.status||503;res.status(status).json({error:status>=500?'Service unavailable':error.message});}};
}
