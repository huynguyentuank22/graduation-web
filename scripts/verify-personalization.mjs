import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { defaultVisitorContext, prepareFlow, invitationRecipientText } from '../src/dialogue/personalization.js';

// Only anonymous fixtures enter browser tests. Never load the owner's registry.
const people = {
 friend: { name:'Guest Test', self:'tao', address:'mày', recipientSelf:'tao', recipientAddress:'mày', dialogueType:'friend' },
 senior: { name:'Senior Test', self:'em', address:'thầy', recipientSelf:'thầy', recipientAddress:'em', dialogueType:'senior' },
 junior: { name:'Junior Test', self:'anh', address:'em', recipientSelf:'em', recipientAddress:'anh', dialogueType:'junior' },
};
const browser = await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
try {
 for (const [index,profile] of ['huy','lina'].entries()) {
  const members=structuredClone(people);
  if(profile==='lina') Object.assign(members.junior,{self:'chị',recipientAddress:'chị'});
  const registry={schemaVersion:'1.0',profiles:{[profile]:members}};
  const port=8021+index, base=`http://127.0.0.1:${port}`;
  const child=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(port),INVITATION_PROFILE:profile,RECIPIENT_SOURCE:'file',INVITATION_RECIPIENTS_JSON:JSON.stringify(registry)},stdio:['ignore','pipe','pipe']});
  try {
   await new Promise((resolve,reject)=>{ const timer=setTimeout(()=>reject(Error('Test server startup timeout')),10000);child.once('error',reject);child.once('exit',()=>reject(Error('Test server stopped')));child.stdout.on('data',()=>{clearTimeout(timer);resolve();}); });
   for(const kind of ['friend','senior','junior']) {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(`${base}/?to=${kind}`);
    await expect(page.locator('.default-visitor-screen')).toHaveCount(0);
    await page.locator('.dialogue-text').waitFor();
    const response=await page.request.get(`${base}/api/invitation-context?to=${kind}`);
    assert.match(response.headers()['cache-control'],/no-store/);
    const context=await response.json();assert.equal(context.dialogueType,kind);
    const template=JSON.parse(await readFile(`profiles/${profile}/dialogues/${kind}.vi.json`,'utf8'));
    const flow=prepareFlow(template,context);
    const ui=JSON.parse(await readFile(`profiles/${profile}/ui.vi.json`,'utf8'));
    await expect(page.getByRole('textbox')).toHaveAccessibleName(`Câu trả lời của ${context.tokens.address} (tối đa 200 ký tự)`);
    await page.getByRole('button',{name:ui.send,exact:true}).click();
    const capital=context.tokens.address[0].toLocaleUpperCase('vi-VN')+context.tokens.address.slice(1);
    await expect(page.locator('.input-status')).toHaveText(`${capital} nhập từ 1 đến 200 ký tự nha!`);
    await page.reload();await page.locator('.choice-button').first().waitFor();
    await expect(page.locator('.dialogue-text')).toHaveText(flow.nodes.find(n=>n.id===flow.startNodeId).text);
    const heights=[];
    // Traverse actual fixed-choice graph, including invitation and post RSVP.
    for(let guard=0;guard<100;guard++) {
     if(await page.locator('.dialogue-panel').count()) heights.push(await page.locator('.dialogue-panel').evaluate(n=>n.getBoundingClientRect().height));
     if(await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('graduation:v3:')&&JSON.parse(localStorage[k]).phase==='completed'))) break;
     if(await page.locator('.card-actions button').count()) {
      await expect(page.locator('.invitation-intro')).toHaveText(invitationRecipientText(ui.chooseCeremony,context));
      await page.locator('.card-actions button:not(.download-invitation)').click();
     }
     else if(await page.locator('.choice-button').count()) await page.locator('.choice-button').first().click();
     else if(await page.locator('.continue-button').count()) {await page.waitForTimeout(190);await page.locator('.continue-button').click();}
     else if(await page.locator('.open-button').count()) await page.locator('.open-button').click();
     await page.waitForTimeout(40);
     assert.ok(guard<99,'Graph must reach completion');
    }
    assert.ok(Math.max(...heights)-Math.min(...heights)<=1,`Frame stays fixed across selected variant: ${JSON.stringify([...new Set(heights)])}`);
    await page.reload();await page.locator('.experience-toolbar').waitFor();
    await page.getByRole('button',{name:'Home',exact:true}).click();
    await expect(page.locator('.dialogue-text')).toHaveText(flow.nodes.find(n=>n.id===flow.startNodeId).text);
    await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();await page.locator('.invitation-card').waitFor();
    await page.keyboard.press('Escape');
    await expect(page.locator('.dialogue-text')).toHaveText(flow.nodes.find(n=>n.id===flow.startNodeId).text);
    const other=kind==='friend'?'senior':'friend';
    await page.goto(`${base}/?to=${other}`);
    await page.locator('.dialogue-text').waitFor();
    await expect(page.locator('.experience-toolbar')).toHaveCount(0);
    const nextContext=await (await page.request.get(`${base}/api/invitation-context?to=${other}`)).json();
    const nextTemplate=JSON.parse(await readFile(`profiles/${profile}/dialogues/${other}.vi.json`,'utf8'));
    const nextFlow=prepareFlow(nextTemplate,nextContext);
    await expect(page.locator('.dialogue-text')).toHaveText(nextFlow.nodes.find(n=>n.id===nextFlow.startNodeId).text);
    assert.deepEqual(errors,[]);
    await page.close();console.log(`PASS ${profile}/${kind}: context, copy, full graph, fixed frame, reload, Home, quick view`);
   }
   const page=await browser.newPage();
   for(const query of ['', '?to=', '?to=unknown','?to=friend&to=senior','?to=default']) {
    const c=await (await page.request.get(`${base}/api/invitation-context${query}`)).json();
    assert.equal(c.recipientKey,'default');assert.equal(c.dialogueType,'friend');
   }
   for(const path of ['/private/recipients.json','/profiles/huy/recipients.vi.json','/src/data/recipients.vi.json']) assert.equal((await page.request.get(base+path)).status(),404);
   await page.close();
   const intake=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),intakeErrors=[];intake.on('pageerror',error=>intakeErrors.push(error.message));
   await intake.goto(base);await expect(intake.locator('.default-visitor-screen')).toBeVisible();
   await intake.locator('input[name="viewerName"]').fill('QA Em');await intake.locator('select[name="viewerRelation"]').selectOption('em');
   await intake.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
   const visitorContext=defaultVisitorContext(profile,{name:'QA Em',relation:'em'}),juniorTemplate=JSON.parse(await readFile(`profiles/${profile}/dialogues/junior.vi.json`,'utf8')),visitorFlow=prepareFlow(juniorTemplate,visitorContext);
   await expect(intake.locator('.default-visitor-screen')).toHaveCount(0);await expect(intake.locator('.dialogue-text')).toHaveText(visitorFlow.nodes.find(n=>n.id===visitorFlow.startNodeId).text);
   assert.deepEqual(intakeErrors,[]);await intake.close();console.log(`PASS ${profile}/default intake: required identity and em → junior`);
  } finally { child.kill(); }
 }
} finally { await browser.close(); }
