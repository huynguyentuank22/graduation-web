// Explicit hosted QA against the selected project. Creates ONLY anonymous QA
// recipients/accounts, and cleans those exact generated IDs in finally.
import { chromium, expect } from '@playwright/test';
import { randomUUID, randomBytes } from 'node:crypto';
import { spawn } from 'node:child_process';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { supabaseClient, result } from '../server/supabase.js';

const db=supabaseClient(),run=randomBytes(5).toString('hex'),password=randomBytes(24).toString('base64url')+'Aa1!';
const email=`qa-${run}@example.invalid`,ids=[],servers=[];
let actor,browser;
async function start(profile,port) {
 const child=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(port),INVITATION_PROFILE:profile,RECIPIENT_SOURCE:'supabase',INVITATION_TRACKING_ENABLED:'true'},stdio:['ignore','pipe','pipe']});servers.push(child);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('QA server timeout')),10000);child.once('error',reject);child.once('exit',()=>reject(Error('QA server exited')));child.stdout.once('data',()=>{clearTimeout(timer);resolve();});});
 return `http://127.0.0.1:${port}`;
}
async function traverse(page,attendance='yes') {
 for(let guard=0;guard<100;guard++) {
  const node=await page.locator('#app').getAttribute('data-node-id');
  if(node==='experience_complete')return;
  if(await page.locator('.card-actions button').count())await page.locator('.card-actions button').click();
  else if(await page.locator('.choice-button').count()) {
   const index=node==='post_rsvp_question'?['yes','maybe','no'].indexOf(attendance):0;
   await page.locator('.choice-button').nth(index).click();
  }else if(await page.locator('.continue-button').count()){await page.waitForTimeout(190);await page.locator('.continue-button').click();}
  else if(await page.locator('.open-button').count())await page.locator('.open-button').click();
  await page.waitForTimeout(70);
 }
 throw Error('QA graph did not finish');
}
try {
 const created=await db.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw Error('QA auth setup failed');actor=created.data.user.id;
 await result(db.from('admin_memberships').insert(['huy','lina'].map(profile_id=>({user_id:actor,profile_id,role:'owner'}))));
 const fixtures={};
 for(const profile of ['huy','lina']) {
  const rows=['friend','senior','junior'].map(kind=>({code:`qa-${run}-${kind}`,name:`QA ${kind}`,self:kind==='senior'?'em':kind==='junior'?(profile==='lina'?'chị':'anh'):'tao',address:kind==='senior'?'chị':kind==='junior'?'em':'mày',recipient_self:kind==='senior'?'chị':kind==='junior'?'em':'tao',recipient_address:kind==='senior'?'em':kind==='junior'?(profile==='lina'?'chị':'anh'):'mày',dialogue_type:kind,active:true}));
  fixtures[profile]=await result(db.rpc('invitation_save_recipients',{p_actor:actor,p_profile:profile,p_rows:rows}));ids.push(...fixtures[profile].map(r=>r.id));
 }
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 for(const [index,profile] of ['huy','lina'].entries()) {
  const base=await start(profile,8041+index);
  if(!process.argv.includes('--admin-only'))for(const [kindIndex,row] of fixtures[profile].entries()) {
   const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[],rejected=[];
   page.on('pageerror',error=>errors.push(error.message));
   page.on('response',response=>{if(response.url().endsWith('/api/interaction')&&response.status()>=400)rejected.push(response.status());});
   await page.goto(`${base}/?to=${row.code}`);await expect(page.locator('.dialogue-text')).toContainText(row.name);
   await expect(page.locator('.tracking-notice,.tracking-dismiss')).toHaveCount(0);
   await expect(page.getByRole('button',{name:'Đã hiểu',exact:true})).toHaveCount(0);
   const choice=['yes','maybe','no'][kindIndex];await traverse(page,choice);
   await expect.poll(async()=>{const p=await result(db.from('recipient_progress').select('first_completed_at,latest_attendance_choice').eq('recipient_id',row.id).maybeSingle());return Boolean(p?.first_completed_at)&&p.latest_attendance_choice===choice;},{timeout:15000}).toBe(true);
   const original=await result(db.from('recipient_progress').select('*').eq('recipient_id',row.id).single());
   await page.getByRole('button',{name:'Home',exact:true}).click();await expect(page.locator('.dialogue-text')).toContainText(row.name);
   await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();await page.keyboard.press('Escape');
   const after=await result(db.from('recipient_progress').select('*').eq('recipient_id',row.id).single());assert.equal(after.first_completed_at,original.first_completed_at);
   await page.waitForTimeout(500);assert.deepEqual(errors,[]);assert.deepEqual(rejected,[]);
   const anon=supabaseClient({auth:true});assert.ok((await anon.from('recipients').select('id')).error,'Anonymous database read denied');
   await page.close();console.log(`PASS hosted ${profile}/${row.dialogue_type}: browser → API → DB completion/attendance; replay/quick view preserve first completion`);
  }
  const admin=await browser.newPage();
  await admin.goto(`${base}/admin`);await admin.getByLabel('Email',{exact:true}).fill(email);await admin.getByLabel('Mật khẩu',{exact:true}).fill(password);await admin.getByRole('button',{name:'Đăng nhập',exact:true}).click();
  await expect(admin.getByRole('heading',{name:'Graduation · Quản trị',exact:true})).toBeVisible();
  await admin.getByLabel('Website',{exact:true}).selectOption(profile);
  await admin.getByLabel('Tìm tên',{exact:true}).fill('QA');await admin.getByRole('button',{name:'Lọc',exact:true}).click();
  await expect(admin.locator('tbody')).toContainText('QA');
  await mkdir('private/qa-previews',{recursive:true});
  await admin.screenshot({path:`private/qa-previews/admin-${profile}-desktop.png`,fullPage:true});
  await admin.setViewportSize({width:390,height:844});
  await admin.screenshot({path:`private/qa-previews/admin-${profile}-mobile.png`,fullPage:true});
  const response=await admin.request.get(`${base}/api/admin?action=recipients&profile=${profile}&search=QA`);assert.equal(response.status(),200);const data=await response.json();assert.ok(data.rows.some(r=>r.code===fixtures[profile][0].code));
  const target=fixtures[profile][0];
  const post=(action,body)=>admin.request.post(`${base}/api/admin?action=${action}&profile=${profile}`,{headers:{Origin:base},data:body});
  const disabled=await post('save',{...target,active:false});assert.equal(disabled.status(),200);const updated=(await disabled.json()).row;
  assert.equal((await post('save',{...target,name:'Stale edit'})).status(),409,'Concurrent edit rejected');
  const inactive=await (await admin.request.get(`${base}/api/invitation-context?to=${target.code}`)).json();assert.equal(inactive.recipientKey,'default');
  assert.equal((await post('save',{...updated,active:true})).status(),200);
  const preview=await (await post('import-preview',{rows:[{...target,name:'QA reviewed change'}]})).json();
  assert.equal((await post('import-apply',{plan:{...preview.plan,profile:profile==='huy'?'lina':'huy'},signature:preview.signature})).status(),400);
  assert.equal((await post('import-apply',{plan:preview.plan,signature:preview.signature})).status(),200);
  assert.equal((await admin.request.get(`${base}/api/admin?action=recipients&profile=${profile}&stage=unopened`)).status(),200,'Unopened filter is a valid anti-join');
  // A fresh membership lookup must enforce changes without waiting for JWT expiry.
  await result(db.from('admin_memberships').update({role:'viewer'}).eq('user_id',actor).eq('profile_id',profile));
  assert.equal((await post('save',{...target,name:'Forbidden edit'})).status(),403);
  await result(db.from('admin_memberships').delete().eq('user_id',actor).eq('profile_id',profile));
  assert.equal((await admin.request.get(`${base}/api/admin?action=summary&profile=${profile}`)).status(),403);
  await result(db.from('admin_memberships').insert({user_id:actor,profile_id:profile,role:'owner'}));
  await admin.getByRole('button',{name:'Thêm người nhận',exact:true}).click();await expect(admin.getByRole('dialog')).toBeVisible();await admin.getByRole('button',{name:'Đóng',exact:true}).click();
  await admin.getByRole('button',{name:'Đăng xuất',exact:true}).click();await expect(admin.getByRole('button',{name:'Đăng nhập',exact:true})).toBeVisible();
  assert.equal((await admin.request.get(`${base}/api/admin?action=summary&profile=${profile}`)).status(),401);
  assert.equal((await admin.request.post(`${base}/api/interaction`,{data:{action:'start'}})).status(),403,'Missing Origin denied');
  await admin.close();console.log(`PASS hosted ${profile}: admin login, scoped list, UI dialog, logout and Origin guard`);
 }
} finally {
 await browser?.close();for(const child of servers)child.kill();
 if(ids.length) {
  await result(db.from('interaction_events').delete().in('recipient_id',ids));
  await result(db.from('recipient_progress').delete().in('recipient_id',ids));
  await result(db.from('visit_sessions').delete().in('recipient_id',ids));
  await result(db.from('admin_audit_events').delete().in('recipient_id',ids));
  await result(db.from('recipients').delete().in('id',ids));
 }
 if(actor){await result(db.from('admin_audit_events').delete().eq('actor_id',actor));await result(db.from('admin_memberships').delete().eq('user_id',actor));const removed=await db.auth.admin.deleteUser(actor);if(removed.error)throw Error('QA account cleanup failed');}
 console.log('Anonymous QA fixtures cleaned up; owner records untouched.');
}
