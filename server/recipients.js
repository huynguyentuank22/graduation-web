import { supabaseClient, result, databaseConfig } from './supabase.js';
import { resolveRecipient } from './recipient-context.js';
import { defaultContext, recipientCodePattern } from '../src/dialogue/personalization.js';

export function recipientTokens(row) {
  return {name:row.name,self:row.self,address:row.address,recipientSelf:row.recipient_self,recipientAddress:row.recipient_address};
}
export async function recipientContext(search,profile,db) {
  if(databaseConfig().source!=='supabase'&&!db) return {...resolveRecipient(search,profile),trackingEnabled:false};
  const codes=new URLSearchParams(search).getAll('to');
  if(codes.length!==1||codes[0]==='default'||codes[0].length>100||!recipientCodePattern.test(codes[0])) return {...defaultContext(profile),trackingEnabled:databaseConfig().tracking};
  const row=await result((db||supabaseClient()).from('recipients').select('id,code,name,self,address,recipient_self,recipient_address,dialogue_type,version').eq('profile_id',profile).eq('code',codes[0]).eq('active',true).maybeSingle());
  if(!row) return {...defaultContext(profile),trackingEnabled:databaseConfig().tracking};
  return {profileId:profile,recipientKey:row.code,dialogueType:row.dialogue_type,tokens:recipientTokens(row),trackingEnabled:databaseConfig().tracking,recipientVersion:row.version};
}
