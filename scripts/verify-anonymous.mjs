// Hosted QA creates only random anonymous visits and deletes those exact visits.
import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { supabaseClient, result } from '../server/supabase.js';

const db=supabaseClient(),servers=[],visits=[];
let browser,actor;
async function start(profile,port) {
 const child=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(port),INVITATION_PROFILE:profile,RECIPIENT_SOURCE:'supabase',INVITATION_TRACKING_ENABLED:'true'},stdio:['ignore','pipe','pipe']});servers.push(child);
 await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server timeout')),10000);child.once('error',reject);child.stdout.once('data',()=>{clearTimeout(timer);resolve();});});
 return `http://127.0.0.1:${port}`;
}
try {
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 for(const [index,profile] of ['huy','lina'].entries()) {
  const base=await start(profile,8151+index),page=await browser.newPage({reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('response',async response=>{
   if(response.url().endsWith('/api/interaction')&&response.request().postDataJSON()?.action==='start'&&response.ok()) {
    const session=await response.json();if(!visits.includes(session.sessionId))visits.push(session.sessionId);
   }
  });
  await page.goto(base);await page.locator('input[name="viewerName"]').fill(`QA Visitor ${profile}`);
  const relation=profile==='huy'?'em':'thay';await page.locator('select[name="viewerRelation"]').selectOption(relation);
  const first=page.waitForResponse(r=>r.url().endsWith('/api/interaction')&&r.request().postDataJSON()?.action==='start');
  await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();const response=await first;assert.equal(response.status(),200);
  const session=await response.json(),startBody=response.request().postDataJSON();assert.equal(startBody.code,'default');
  assert.equal(startBody.viewerName,`QA Visitor ${profile}`);assert.equal(startBody.viewerRelation,relation);
  assert.equal(startBody.flowRevision.endsWith(profile==='huy'?':junior':':senior'),true,'relationship selects the intended graph');
  // Start retry must not overwrite progressed state or count a second visit.
  const again=await page.request.post(`${base}/api/interaction`,{headers:{Origin:base},data:startBody});assert.equal(again.status(),200);assert.equal((await again.json()).sessionId,session.sessionId);
  const wrong=await page.request.post(`${base}/api/interaction`,{headers:{Origin:base},data:{...startBody,startToken:'x'.repeat(43)}});assert.equal(wrong.status(),403);
  await page.reload();await expect(page.locator('.choice-list')).toBeVisible();
  for(let guard=0;guard<100;guard++) {
   const id=await page.locator('#app').getAttribute('data-node-id');if(id==='experience_complete')break;
   if(await page.locator('.card-actions button:not(.download-invitation)').count())await page.locator('.card-actions button:not(.download-invitation)').click();
   else if(await page.locator('.choice-button').count())await page.locator('.choice-button').first().click();
   else if(await page.locator('.continue-button').count()){await page.waitForTimeout(190);await page.locator('.continue-button').click();}
   else if(await page.locator('.open-button').count())await page.locator('.open-button').click();
   await page.waitForTimeout(70);
  }
  await expect.poll(async()=>{const s=await result(db.from('anonymous_sessions').select('completed,latest_attendance_choice').eq('id',session.sessionId).single());return s.completed&&s.latest_attendance_choice==='yes';},{timeout:15000}).toBe(true);
  const personal=await result(db.from('recipient_progress').select('recipient_id').eq('recipient_id',session.sessionId));assert.equal(personal.length,0);
  const saved=await result(db.from('anonymous_sessions').select('profile_id,last_sequence,viewer_name,viewer_relation,flow_revision').eq('id',session.sessionId).single());assert.equal(saved.profile_id,profile);assert.ok(saved.last_sequence>0);assert.equal(saved.viewer_name,`QA Visitor ${profile}`);assert.equal(saved.viewer_relation,relation);assert.equal(saved.flow_revision.endsWith(profile==='huy'?':junior':':senior'),true);
  await page.request.post(`${base}/api/interaction`,{headers:{Origin:base},data:startBody});
  const retained=await result(db.from('anonymous_sessions').select('last_sequence,completed').eq('id',session.sessionId).single());assert.equal(retained.last_sequence,saved.last_sequence);assert.equal(retained.completed,true);
  assert.deepEqual(errors,[]);await page.close();
  console.log(`PASS hosted anonymous ${profile}: default -> API -> DB completion/attendance; reload/retry deduplication and token protection`);
 }
 const suffix=randomBytes(6).toString('hex'),email=`qa-anonymous-${suffix}@example.invalid`,password=randomBytes(24).toString('base64url')+'Aa1!';
 const created=await db.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw Error('QA account setup failed');actor=created.data.user.id;
 await result(db.from('admin_memberships').insert({user_id:actor,profile_id:'huy',role:'viewer'}));
 const page=await browser.newPage({viewport:{width:390,height:844}}),base='http://127.0.0.1:8151';
 const signed=await page.request.post(`${base}/api/admin?action=login&profile=huy`,{headers:{Origin:base,'X-Admin-Request':'1'},data:{email,password}});assert.equal(signed.status(),200);
 const summary=await page.request.get(`${base}/api/admin?action=summary&profile=huy`,{headers:{'X-Admin-Request':'1'}});assert.equal(summary.status(),200);
 const counts=await summary.json();assert.ok(counts.anonymous.visits>=1);assert.ok(counts.anonymous.completed>=1);assert.ok(counts.anonymous.yes>=1);
 const visitorResponse=await page.request.get(`${base}/api/admin?action=default-visitors&profile=huy&page=0`,{headers:{'X-Admin-Request':'1'}});assert.equal(visitorResponse.status(),200);
 const visitorRows=await visitorResponse.json();assert.ok(visitorRows.rows.some(row=>row.viewer_name==='QA Visitor huy'&&row.viewer_relation==='em'));
 const deniedVisitors=await page.request.get(`${base}/api/admin?action=default-visitors&profile=lina&page=0`,{headers:{'X-Admin-Request':'1'}});assert.equal(deniedVisitors.status(),403);
 const denied=await page.request.get(`${base}/api/admin?action=summary&profile=lina`,{headers:{'X-Admin-Request':'1'}});assert.equal(denied.status(),403);
 await page.goto(`${base}/admin`);const stats=page.locator('[aria-label="Thống kê link mặc định"]');await expect(stats.locator('.stat')).toHaveCount(6);await expect(stats.locator('strong').first()).toHaveText(String(counts.anonymous.visits));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 await page.close();console.log('PASS hosted admin: anonymous counts displayed on mobile, recipient counts separate, cross-profile access denied');
} finally {
 await browser?.close();for(const child of servers)child.kill();
 if(visits.length)await result(db.from('anonymous_sessions').delete().in('id',visits));
 if(actor){await result(db.from('admin_memberships').delete().eq('user_id',actor));const removed=await db.auth.admin.deleteUser(actor);if(removed.error)throw Error('QA account cleanup failed');}
}
