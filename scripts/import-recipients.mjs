import { readFile, writeFile } from 'node:fs/promises';
import { supabaseClient, databaseConfig, result } from '../server/supabase.js';
import { importDiff, signPlan, verifyPlan } from '../server/recipient-import.js';

const db=supabaseClient(),email=process.argv[process.argv.indexOf('--actor-email')+1];
if(!email||!email.includes('@'))throw Error('Use --actor-email <existing admin email>');
const users=await db.auth.admin.listUsers({page:1,perPage:100});if(users.error)throw Error('Auth lookup failed');
const actor=users.data.users.find(u=>u.email===email);if(!actor)throw Error('Admin user not found');
const path=new URL('../private/recipient-import-plan.json',import.meta.url);
if(process.argv.includes('--apply')) {
 const plans=JSON.parse(await readFile(path,'utf8'));
 for(const item of plans) {
  if(item.plan.actor!==actor.id||item.plan.expires<Date.now()||!verifyPlan(item.plan,item.signature,databaseConfig().secretKey))throw Error('Import plan expired or changed; preview again');
  if(!item.plan.rows.length)continue;
  const {error}=await db.rpc('invitation_save_recipients',{p_actor:actor.id,p_profile:item.plan.profile,p_rows:item.plan.rows});
  if(error)throw Error('Import conflict; preview again');
  console.log(`Applied ${item.plan.profile}: ${item.plan.rows.length} changes`);
 }
} else {
 const registry=JSON.parse(await readFile(new URL('../private/recipients.json',import.meta.url),'utf8')),plans=[];
 for(const profile of ['huy','lina']) {
  const existing=[];for(let start=0;;start+=500){const rows=await result(db.from('recipients').select('*').eq('profile_id',profile).order('id').range(start,start+499));existing.push(...rows);if(rows.length<500)break;}
  const rows=Object.entries(registry.profiles[profile]).map(([code,r])=>({code,name:r.name,self:r.self,address:r.address,recipient_self:r.recipientSelf,recipient_address:r.recipientAddress,dialogue_type:r.dialogueType,active:true}));
  const diff=importDiff(rows,existing),plan={actor:actor.id,profile,expires:Date.now()+600000,rows:diff.changes.map(c=>c.after)};
  plans.push({plan,signature:signPlan(plan,databaseConfig().secretKey),diff});
  console.log(`Preview ${profile}: ${diff.changes.length} changes, ${diff.unchanged.length} unchanged, ${diff.absent.length} absent (not deleted)`);
 }
 await writeFile(path,JSON.stringify(plans,null,2)+'\n');console.log('Private signed preview saved. Use --apply after reviewing.');
}
