import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
try {
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]) {
  const page=await browser.newPage({viewport,reducedMotion:'reduce'}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let apiCalls=0;
  await page.route('**/api/dialogue/route',async route=>{apiCalls++;await route.fulfill({json:{responseNodeId:'invitation'}});});
  await page.goto((process.env.UI_BASE_URL || 'http://127.0.0.1:8000'));
  await page.locator('.choice-button').first().focus(); await page.keyboard.press('ArrowDown'); assert.equal(await page.locator('.choice-button').nth(1).evaluate(e=>e===document.activeElement),true);
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-dialogue-${viewport.width}.png`,fullPage:true});
  
  await page.getByLabel('Câu trả lời của bạn').fill('hi');
  await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await page.getByText('Tui đọc được tin nhắn của bạn rồi nè!',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Bỏ qua hội thoại'}).click();
  await page.locator('.invitation-card').waitFor();
  await expect.poll(async()=>{ const box=await page.locator('.invitation-card').boundingBox(); return box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1; }).toBe(true);
  await page.getByRole('button',{name:'Xem lại hội thoại'}).click();
  await page.getByRole('button',{name:'Hellooo! Dạo này sao rồi?',exact:true}).click();
  for(let guard=0;guard<30;guard++) {
   if(await page.locator('.invitation-card').count())break;
   const choices=page.locator('.choice-button');
   if(await choices.count()) await choices.first().click();
   else if(await page.locator('.continue-button').count()){await page.waitForTimeout(200);await page.locator('.continue-button').click();}
   else if(await page.locator('.open-button').count())await page.locator('.open-button').click();
   await page.waitForTimeout(30);
  }
  await page.locator('.invitation-card').waitFor();assert.equal(apiCalls,1);assert.deepEqual(errors,[]);
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-preview-${viewport.width}.png`,fullPage:true});
  console.log(`PASS ${viewport.width}x${viewport.height}: input allowlist fallback, replay, fixed path, invitation fit, no JS errors`);
  await page.close();
 }
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.route('**/api/dialogue/route',async r=>{await new Promise(resolve=>setTimeout(resolve,300));try{await r.fulfill({json:{responseNodeId:'greet_custom_tease'}});}catch{}});
 await page.goto((process.env.UI_BASE_URL || 'http://127.0.0.1:8000'));await page.getByLabel('Câu trả lời của bạn').fill('test');await page.getByRole('button',{name:'Gửi',exact:true}).click();await page.getByRole('button',{name:'Bỏ qua hội thoại'}).click();await page.waitForTimeout(500);assert.equal(await page.locator('.invitation-card').count(),1);console.log('PASS skip during pending request ignores late result');
} finally {await browser.close();}
