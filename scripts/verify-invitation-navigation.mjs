import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
import {readProfileData} from '../server/profile.js';
import {defaultContext,prepareFlow} from '../src/dialogue/personalization.js';

const servers=['huy','lina'].map((profile,i)=>spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(8068+i),INVITATION_PROFILE:profile},stdio:'ignore'}));let browser;
try{
 for(const port of [8068,8069])for(let i=0;i<80;i++){try{if((await fetch(`http://127.0.0.1:${port}`)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 for(const [i,profile] of ['huy','lina'].entries())for(const kind of ['friend','senior','junior']){
  const context={...defaultContext(profile),recipientKey:'qa-recipient',dialogueType:kind,trackingEnabled:true},flow=prepareFlow(readProfileData(`dialogues/${kind}.vi.json`,profile),context);
  const page=await browser.newPage({reducedMotion:kind==='junior'?'reduce':'no-preference'}),events=[];let starts=0;
  if(kind==='senior')await page.addInitScript(()=>{Element.prototype.animate=()=>{throw Error('animation unavailable');};});
  await page.route('**/api/invitation-context*',r=>r.fulfill({json:context}));
  await page.route('**/api/interaction',r=>{const b=r.request().postDataJSON();events.push(...(b.events||[]));if(b.action==='start')starts++;return r.fulfill({json:b.action==='start'?{sessionId:'11111111-1111-4111-8111-111111111111',token:'a'.repeat(43)}:{}});});
  await page.addInitScript(({profile,flow})=>localStorage.setItem(`graduation:v3:${profile}:qa-recipient`,JSON.stringify({version:3,profileId:profile,recipientKey:'qa-recipient',flowRevision:flow.contentRevision,currentNodeId:flow.startNodeId,phase:'pre_dialogue',invitationOpened:true,experienceCompleted:false,routingHistory:[]})),{profile,flow});
  await page.goto(`http://127.0.0.1:${8068+i}/?to=qa-recipient`);
  await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();
  await expect(page.locator('.card-actions button').first()).toHaveText('Tiếp tục');
  await page.keyboard.press('Escape');await expect(page.locator('#app')).toHaveAttribute('data-node-id',flow.startNodeId);
  await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();await page.locator('.card-actions button').first().click();
  if(kind==='friend')await page.keyboard.press('Escape'); // In-flight Continue owns the animation until it finishes.
  await expect(page.locator('#app')).toHaveAttribute('data-node-id',flow.postInvitationStartNodeId);
  await expect(page.locator('.invitation-card')).toHaveCount(0);
  await expect.poll(()=>events.some(e=>e.type==='transition'&&e.nodeId===flow.postInvitationStartNodeId)).toBe(true);
  assert.ok(events.some(e=>e.fromNodeId===flow.startNodeId&&e.nodeId===flow.invitationNodeId&&e.optionId==='invitation_shortcut'));
  assert.equal(starts,1,'shortcut must retain the same session');
  assert.ok(!events.some(e=>['yes','maybe','no'].includes(e.optionId)),'shortcut must not answer RSVP');
  await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();await expect(page.locator('.card-actions button').first()).toHaveText('Đóng thiệp');
  await page.locator('.card-actions button').first().click();await expect(page.locator('#app')).toHaveAttribute('data-node-id',flow.postInvitationStartNodeId);
  const stored=await page.evaluate(profile=>JSON.parse(localStorage.getItem(`graduation:v3:${profile}:qa-recipient`)),profile);assert.equal(stored.experienceCompleted,false);
  // All four toolbar introductions are graph nodes, including wishes after parking.
  await page.locator('.choice-button').first().click();
  const visited=[];
  for(let guard=0;guard<35;guard++){
   const id=await page.locator('#app').getAttribute('data-node-id');if(visited.at(-1)!==id)visited.push(id);
   if(id===flow.completionNodeId)break;
   await page.waitForTimeout(200);await page.locator('.continue-button').click();
  }
  assert.ok(visited.includes('post_toolbar_wishes'));
  assert.equal(visited[visited.indexOf('post_toolbar_parking')+1],'post_toolbar_wishes');
  assert.equal(visited[visited.indexOf('post_toolbar_wishes')+1],flow.completionNodeId);
  await expect.poll(()=>events.some(e=>e.type==='transition'&&e.nodeId==='post_toolbar_wishes')).toBe(true);
  await page.close();console.log(`PASS invitation shortcut and four toolbar nodes ${profile}/${kind}`);
 }
}finally{await browser?.close();servers.forEach(s=>s.kill());}
