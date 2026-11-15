import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
async function assertInvitationViewportFill(page) {
 const layout=await page.evaluate(()=>{
  const bounds=document.querySelector('.invitation-page').getBoundingClientRect();
  const root=getComputedStyle(document.documentElement);
  return {
   top:bounds.top,
   bottom:bounds.bottom,
   height:bounds.height,
   viewportHeight:window.visualViewport?.height ?? window.innerHeight,
   hasInvitationBackdrop:document.documentElement.classList.contains('invitation-active'),
   appHasInvitationBackdrop:document.querySelector('#app').classList.contains('invitation-active'),
   rootBackgroundImage:root.backgroundImage,
   appBackgroundImage:getComputedStyle(document.querySelector('#app')).backgroundImage,
  };
 });
 assert.ok(Math.abs(layout.top)<=1,`invitation backdrop should start at the viewport top: top=${layout.top}px`);
 assert.ok(layout.bottom>=layout.viewportHeight-1,`invitation backdrop should cover the dynamic viewport: bottom=${layout.bottom}px, viewport=${layout.viewportHeight}px`);
 assert.ok(Math.abs(layout.height-layout.viewportHeight)<=1,`invitation backdrop should match the dynamic viewport height: page=${layout.height}px, viewport=${layout.viewportHeight}px`);
 assert.equal(layout.hasInvitationBackdrop,true,'root canvas should use the invitation background outside the fixed page');
 assert.equal(layout.appHasInvitationBackdrop,true,'app root should expose transparent backing while invitation is visible');
 assert.match(layout.rootBackgroundImage,/linear-gradient/i,'root canvas backdrop should keep the dark overlay');
 assert.match(layout.appBackgroundImage,/linear-gradient/i,'app background should use the same darkened scene instead of a flat strip');
}
try {
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:320,height:568}]) {
  const page=await browser.newPage({viewport,reducedMotion:'reduce'}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let apiCalls=0;
  await page.route('**/api/dialogue/route',async route=>{apiCalls++;await route.fulfill({json:{responseNodeId:'invitation'}});});
  const baseUrl = new URL(process.env.UI_BASE_URL || 'http://127.0.0.1:8000');
  await page.goto(baseUrl.toString());
  await page.locator('.scene').waitFor();
  const sceneFit = await page.evaluate(() => {
   const app = document.querySelector('#app').getBoundingClientRect();
   const scene = document.querySelector('.scene').getBoundingClientRect();
   return { viewportHeight: window.innerHeight, appBottom: app.bottom, sceneBottom: scene.bottom };
  });
  assert.ok(sceneFit.sceneBottom >= sceneFit.viewportHeight - 1, `scene should cover the viewport: scene=${sceneFit.sceneBottom}px, viewport=${sceneFit.viewportHeight}px`);
  assert.ok(Math.abs(sceneFit.appBottom - sceneFit.sceneBottom) <= 1, `app should not expose a blank strip after the scene: app=${sceneFit.appBottom}px, scene=${sceneFit.sceneBottom}px`);
  const profileResponse = await page.request.get(new URL('./src/data/profile.json', baseUrl).toString());
  assert.equal(profileResponse.status(), 200);
  const profile = await profileResponse.json();
  await expect(page).toHaveTitle(profile.tabTitle);
  const faviconPath = await page.locator('link[rel="icon"]').getAttribute('href');
  assert.equal(faviconPath, '/public/assets/invitation/graduation_cap_icon_source.png');
  assert.equal((await page.request.get(new URL(faviconPath, baseUrl).toString())).status(), 200);
  await page.locator('.choice-button').first().focus(); await page.keyboard.press('ArrowDown'); assert.equal(await page.locator('.choice-button').nth(1).evaluate(e=>e===document.activeElement),true);
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-dialogue-${viewport.width}.png`,fullPage:true});
  
  await page.getByLabel('Câu trả lời của bạn').fill('hi');
  await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await page.getByText('Tui đọc được tin nhắn của bạn rồi nè!',{exact:false}).waitFor();
  await page.getByRole('button',{name:'Bỏ qua hội thoại'}).click();
  await page.locator('.invitation-card').waitFor();
  await assertInvitationViewportFill(page);
  await expect(page).toHaveTitle(profile.tabTitle);
  await expect(page.getByRole('link', { name: 'Thông báo của trường', exact: true })).toHaveCount(0);
  await expect.poll(async()=>{ const box=await page.locator('.invitation-card').boundingBox(); return box.x>=0&&box.y>=0&&box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1; }).toBe(true);
  const ceremonies=page.locator('.ceremony-list > .ceremony');
  if(await ceremonies.count()===1) {
   const geometry=await ceremonies.first().evaluate(card=>{const a=card.getBoundingClientRect(),b=document.querySelector('.ceremony-list').getBoundingClientRect();return {centerDelta:Math.abs((a.left+a.right-b.left-b.right)/2),width:a.width,listWidth:b.width};});
   assert.ok(geometry.centerDelta<=1,`single ceremony should be centered; offset=${geometry.centerDelta}px`);
   assert.ok(Math.abs(geometry.width-geometry.listWidth)<=1,`single ceremony should fill the card content width; card=${geometry.width}px list=${geometry.listWidth}px`);
  }
  await page.getByRole('button',{name:'Xem lại hội thoại'}).click();
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('invitation-active')),false,'replaying dialogue should restore the normal root background');
  assert.equal(await page.locator('#app').evaluate(app=>app.classList.contains('invitation-active')),false,'replaying dialogue should restore the normal app background');
  assert.doesNotMatch(await page.locator('#app').evaluate(app=>getComputedStyle(app).backgroundImage),/linear-gradient/i,'replaying dialogue should restore the normal app background');
  const stableScene = await page.locator('.scene').elementHandle();
  const stablePanel = await page.locator('.dialogue-panel').elementHandle();
  const choiceFrameHeight=await page.locator('.dialogue-panel').evaluate(e=>e.getBoundingClientRect().height);
  await page.getByRole('button',{name:'Hellooo! Dạo này sao rồi?',exact:true}).click();
  await page.locator('.dialogue-panel:not(.has-choices)').waitFor();
  assert.equal(await page.evaluate(scene=>document.querySelector('.scene')===scene,stableScene),true,'dialogue scene should remain mounted across node changes');
  assert.equal(await page.evaluate(panel=>document.querySelector('.dialogue-panel')===panel,stablePanel),true,'dialogue panel and portrait should remain mounted across node changes');
  const replyFrameHeight=await page.locator('.dialogue-panel').evaluate(e=>e.getBoundingClientRect().height);
  assert.ok(Math.abs(choiceFrameHeight-replyFrameHeight)<1,`dialogue frame should stay fixed after choice: choice=${choiceFrameHeight}px, reply=${replyFrameHeight}px`);
  const continueBounds=await page.locator('.continue-button').evaluate(button=>{
   const content=button.closest('.dialogue-content').getBoundingClientRect(), control=button.getBoundingClientRect();
   return {right:content.right-control.right,bottom:content.bottom-control.bottom};
  });
  assert.ok(Math.abs(continueBounds.right-12)<=1,`continue chevron should stay at the text column's bottom-right: right=${continueBounds.right}px`);
  assert.ok(Math.abs(continueBounds.bottom-8)<=1,`continue chevron should stay at the text column's bottom-right: bottom=${continueBounds.bottom}px`);
  for(let guard=0;guard<30;guard++) {
   if(await page.locator('.invitation-card').count())break;
   const choices=page.locator('.choice-button');
   if(await choices.count()) await choices.first().click();
   else if(await page.locator('.continue-button').count()){await page.waitForTimeout(200);await page.locator('.continue-button').click();}
   else if(await page.locator('.open-button').count())await page.locator('.open-button').click();
   await page.waitForTimeout(30);
   if(await page.locator('.scene').count()) {
    assert.equal(await page.evaluate(scene=>document.querySelector('.scene')===scene,stableScene),true,'dialogue scene should stay mounted until invitation');
    if(await page.locator('.dialogue-panel').count())assert.equal(await page.evaluate(panel=>document.querySelector('.dialogue-panel')===panel,stablePanel),true,'dialogue panel should stay mounted across graph nodes');
   }
  }
  await page.locator('.invitation-card').waitFor();await assertInvitationViewportFill(page);assert.equal(apiCalls,1);assert.deepEqual(errors,[]);
  const contactLayout=await page.locator('.contact-line').first().evaluate(line=>{
   const copy=line.querySelector('.contact-copy'), list=line.querySelector('.contact-list'), entries=[...list.children];
   if(entries.length<2)return {count:entries.length};
   const headingTop=copy.querySelector('strong').getBoundingClientRect().top;
   const firstTop=entries[0].getBoundingClientRect().top;
   const inlineGap=Math.abs(firstTop-headingTop);
   const narrowWidth=Math.ceil(Math.max(...entries.map(entry=>entry.offsetWidth))+2);
   const fixture=document.createElement('div');fixture.className='contact-list';
   Object.assign(fixture.style,{position:'fixed',left:'-10000px',top:'0',width:`${narrowWidth}px`,maxWidth:`${narrowWidth}px`,visibility:'hidden'});
   for(const entry of entries)fixture.append(entry.cloneNode(true));
   document.body.append(fixture);
   const wrappedEntries=[...fixture.children],first=wrappedEntries[0].getBoundingClientRect(),second=wrappedEntries[1].getBoundingClientRect();
   fixture.remove();
   return {count:entries.length,inlineGap,wrapped:second.top>first.top,wrapGap:second.top-first.bottom};
  });
  if(contactLayout.count>1){
   if(viewport.width>=900)assert.ok(contactLayout.inlineGap<6,`contact label and first number should flow together: gap=${contactLayout.inlineGap}px`);
   assert.ok(contactLayout.wrapped,`narrow contact list should wrap its second entry`);
   assert.ok(contactLayout.wrapGap<=2,`wrapped contacts should stay on adjacent lines: gap=${contactLayout.wrapGap}px`);
  }
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-preview-${viewport.width}.png`,fullPage:true});
  console.log(`PASS ${viewport.width}x${viewport.height}: viewport fill, fixed dialogue frame/chevron, compact contacts, invitation fit`);
  await page.close();
 }
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.route('**/api/dialogue/route',async r=>{await new Promise(resolve=>setTimeout(resolve,300));try{await r.fulfill({json:{responseNodeId:'greet_custom_tease'}});}catch{}});
 await page.goto((process.env.UI_BASE_URL || 'http://127.0.0.1:8000'));await page.getByLabel('Câu trả lời của bạn').fill('test');await page.getByRole('button',{name:'Gửi',exact:true}).click();await page.getByRole('button',{name:'Bỏ qua hội thoại'}).click();await page.waitForTimeout(500);assert.equal(await page.locator('.invitation-card').count(),1);console.log('PASS skip during pending request ignores late result');
} finally {await browser.close();}
