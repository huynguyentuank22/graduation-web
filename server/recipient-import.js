import { createHmac, timingSafeEqual } from 'node:crypto';
import { dialogueTypes, recipientCodePattern } from '../src/dialogue/personalization.js';
import { fail } from './http.js';

export function validateRecipient(raw,{create=false}={}) {
 const row={};
 for(const field of ['code','name','self','address','recipient_self','recipient_address','dialogue_type']) {
  if(typeof raw?.[field]!=='string'||!raw[field].trim()||raw[field].trim().length>(field==='code'?100:160)) fail(400,`Invalid ${field}`);
  row[field]=raw[field].trim();
 }
 if(!recipientCodePattern.test(row.code)||row.code==='default'||!dialogueTypes.includes(row.dialogue_type)) fail(400,'Invalid code or dialogue type');
 if(typeof raw.active!=='boolean') fail(400,'Active must be boolean');row.active=raw.active;
 if(raw.id&&!create) {if(!/^[0-9a-f-]{36}$/i.test(raw.id)||!Number.isInteger(raw.version)||raw.version<1) fail(400,'Invalid recipient version');row.id=raw.id;row.version=raw.version;}
 return row;
}
export function importDiff(incoming,existing) {
 if(!Array.isArray(incoming)||!incoming.length||incoming.length>500) fail(400,'Import must contain 1–500 rows');
 const byCode=new Map(existing.map(r=>[r.code,r])),seen=new Set(),changes=[],unchanged=[];
 for(const raw of incoming) {
  const row=validateRecipient({...raw,active:raw.active??true},{create:true});
  if(seen.has(row.code)) fail(400,'Duplicate code');seen.add(row.code);
  const old=byCode.get(row.code);
  if(old) {row.id=old.id;row.version=old.version;row.active=old.active;} // Import never silently revives disabled links.
  if(old&&Object.keys(row).every(k=>row[k]===old[k])) unchanged.push(row.code);
  else changes.push({before:old||null,after:row});
 }
 return {changes,unchanged,absent:existing.filter(r=>!seen.has(r.code)).map(r=>r.code)};
}
export function signPlan(plan,secret) {return createHmac('sha256',secret).update(JSON.stringify(plan)).digest('hex');}
export function verifyPlan(plan,signature,secret) {
 const expected=signPlan(plan,secret);
 return typeof signature==='string'&&/^[0-9a-f]{64}$/.test(signature)&&timingSafeEqual(Buffer.from(signature),Buffer.from(expected));
}
