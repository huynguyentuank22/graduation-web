import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

export function databaseConfig() {
  let local={};
  if(!process.env.VERCEL&&process.env.NODE_ENV!=='production') {
    try {local=JSON.parse(readFileSync(new URL('../private/supabase.local.json',import.meta.url),'utf8'));} catch { /* Hosting uses environment only. */ }
  }
  return {
    url:process.env.SUPABASE_URL||local.url,
    publishableKey:process.env.SUPABASE_PUBLISHABLE_KEY||local.publishableKey,
    secretKey:process.env.SUPABASE_SECRET_KEY||local.secretKey,
    source:process.env.RECIPIENT_SOURCE||local.recipientSource||'file',
    tracking:process.env.INVITATION_TRACKING_ENABLED==='true'||(process.env.INVITATION_TRACKING_ENABLED===undefined&&local.trackingEnabled===true),
  };
}
export function supabaseClient({auth=false}={}) {
  const config=databaseConfig(),key=auth?config.publishableKey:config.secretKey;
  if(!config.url||!key) throw Object.assign(Error('Database configuration unavailable'),{status:503});
  return createClient(config.url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:(url,options)=>fetch(url,{...options,signal:AbortSignal.timeout(8000)})}});
}
export async function result(query) {
  const {data,error}=await query;
  if(error) throw Object.assign(Error('Database operation failed'),{status:503,code:error.code});
  return data;
}
