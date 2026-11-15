// Production smoke test uses a temporary QA account, never the owner's password.
import { chromium, expect } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import assert from 'node:assert/strict';
import { supabaseClient, result } from '../server/supabase.js';

const base=new URL(process.argv[2]||'https://grad.huynguyentuan.id.vn').origin;
if(![...['grad.huynguyentuan.id.vn'], 'graduation-gvhf282th-huynguyentuan.vercel.app'].includes(new URL(base).hostname))throw Error('Unexpected QA deployment target');
const db=supabaseClient(),suffix=randomBytes(6).toString('hex'),email=`qa-deploy-${suffix}@example.invalid`,password=randomBytes(24).toString('base64url')+'Aa1!';
let actor,browser;
try {
 const account=await db.auth.admin.createUser({email,password,email_confirm:true});if(account.error)throw Error('QA account creation failed');actor=account.data.user.id;
 await result(db.from('admin_memberships').insert(['huy','lina'].map(profile_id=>({profile_id,user_id:actor,role:'viewer'}))));
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 const context=await browser.newContext({viewport:{width:1440,height:900}});
 const headers=process.env.VERCEL_OIDC_TOKEN?{'x-vercel-trusted-oidc-idp-token':process.env.VERCEL_OIDC_TOKEN}:{};
 await context.route('**/*',route=>{const request=route.request();return route.continue({headers:{...request.headers(),...(new URL(request.url()).origin===base?headers:{})}});});
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`${base}/admin`);await expect(page.locator('.login')).toBeVisible();
 await page.locator('[name=email]').fill(email);await page.locator('[name=password]').fill(password);
 const loginResponse=page.waitForResponse(r=>new URL(r.url()).searchParams.get('action')==='login');await page.locator('.login button').click();
 const signed=await loginResponse;if(signed.status()!==200)throw Error(`Production QA sign-in returned ${signed.status()}: ${(await signed.json()).error}`);
 await expect(page.locator('.stats .stat')).toHaveCount(14,{timeout:20000});
 for(const profile of ['huy','lina']){
  await page.locator('[name=profile]').selectOption(profile);await expect(page.locator('tbody tr').first()).toBeVisible();
  const summary=await context.request.get(`${base}/api/admin?action=summary&profile=${profile}`,{headers:{...headers,'X-Admin-Request':'1'}});assert.equal(summary.status(),200);const data=await summary.json();assert.ok(data.total>0);assert.ok(Number.isInteger(data.anonymous.visits));
 }
 const recipient=await context.request.get(`${base}/api/admin?action=recipients&profile=huy`,{headers:{...headers,'X-Admin-Request':'1'}});assert.equal(recipient.status(),200);
 await page.setViewportSize({width:390,height:844});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 assert.deepEqual(errors,[]);
 const out=await context.request.post(`${base}/api/admin?action=logout&profile=huy`,{headers:{...headers,Origin:base,'X-Admin-Request':'1'},data:{}});assert.equal(out.status(),200);
 const denied=await context.request.get(`${base}/api/admin?action=summary&profile=huy`,{headers});assert.equal(denied.status(),401);
 for(const path of ['/private/supabase.local.json','/private/recipients.json','/.env']){const response=await context.request.get(`${base}${path}`,{headers});assert.equal(response.status(),404);}
 console.log(`PASS ${new URL(base).hostname}: admin login, Hy/Lina summaries, mobile, logout, private paths denied`);
} finally {
 await browser?.close();if(actor){await result(db.from('admin_memberships').delete().eq('user_id',actor));const deleted=await db.auth.admin.deleteUser(actor);if(deleted.error)throw Error('QA account cleanup failed');}
}
