import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import {defaultVisitorContext,prepareFlow} from '../src/dialogue/personalization.js';
import {readProfileData} from '../server/profile.js';
const browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
async function submitDefaultIntake(page,name='QA UI',relation='ban'){
 await expect(page.locator('.default-visitor-screen')).toBeVisible();
 await page.locator('input[name="viewerName"]').fill(name);
 await page.locator('select[name="viewerRelation"]').selectOption(relation);
 await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
 const profile=await (await page.request.get(new URL('/src/data/profile.json',page.url()).toString())).json();
 return page.evaluate(profileId=>JSON.parse(sessionStorage.getItem(`graduation:default-visitor:${profileId}`)).visitorSessionKey,profile.id);
}
async function assertChoicesAtBottom(page) {
 const layout=await page.locator('.dialogue-content:has(.choice-list)').evaluate(content=>{
  const choices=content.querySelector('.choice-list'),text=content.querySelector('.dialogue-text');
  const measure=()=>({bottom:choices.getBoundingClientRect().bottom,panelHeight:content.closest('.dialogue-panel').getBoundingClientRect().height,
   gap:content.getBoundingClientRect().bottom-choices.getBoundingClientRect().bottom-parseFloat(getComputedStyle(content).paddingBottom),
   overlap:text.getBoundingClientRect().bottom>choices.getBoundingClientRect().top+.5});
  const before=measure(),original=text.textContent;
  text.textContent='Hello!';const short=measure();text.textContent=original;
  return {before,short};
 });
 assert.ok(Math.abs(layout.before.gap)<1,'answer group must sit at the content bottom padding');
 assert.ok(!layout.before.overlap,'question and answer group must not overlap');
 assert.ok(Math.abs(layout.before.bottom-layout.short.bottom)<1,'shorter dialogue must not move the answer group');
 assert.equal(layout.before.panelHeight,layout.short.panelHeight,'anchoring must preserve panel size');
}
async function reachInvitation(page) {
 for(let guard=0;guard<100;guard++) {
  if(await page.locator('.invitation-card').count()) return;
  if(await page.locator('.choice-button').count()) {await assertChoicesAtBottom(page);await page.locator('.choice-button').first().click();}
  else if(await page.locator('.continue-button').count()) {await page.waitForTimeout(190);await page.locator('.continue-button').click();}
  else if(await page.locator('.open-button').count()) await page.locator('.open-button').click();
  await page.waitForTimeout(35);
 }
 throw Error('Invitation not reached');
}
async function finishExperience(page) {
 const referenceHeight=await page.locator('.dialogue-panel').evaluate(n=>n.getBoundingClientRect().height);
 for(let guard=0;guard<80;guard++) {
  const completed=await page.evaluate(()=>Object.keys(localStorage).some(k=>k.startsWith('graduation:v3:')&&JSON.parse(localStorage[k]).phase==='completed'));
  if(completed) return;
  const height=await page.locator('.dialogue-panel').evaluate(n=>n.getBoundingClientRect().height);
  assert.ok(Math.abs(height-referenceHeight)<=1,`post dialogue frame changed: ${referenceHeight} -> ${height}`);
  if(await page.locator('.choice-button').count()) await page.locator('.choice-button').first().click();
  else if(await page.locator('.continue-button').count()) {await page.waitForTimeout(190);await page.locator('.continue-button').click();}
  await page.waitForTimeout(35);
 }
 throw Error('Completion not reached');
}
async function assertInvitationViewportFill(page) {
 await expect.poll(()=>page.locator('.invitation-card').evaluate(card=>{
  const frame=card.closest('.invitation-page'),reference=parseFloat(getComputedStyle(card).getPropertyValue('--invitation-reference-height'))||0;
  const scale=Math.min(1,(frame.clientWidth-24)/card.offsetWidth,(frame.clientHeight-24)/Math.max(card.offsetHeight,reference));
  return card.style.transform.includes('scale(')&&Math.abs(new DOMMatrix(getComputedStyle(card).transform).a-scale)<.00001;
 })).toBe(true);
 if(page.viewportSize()?.width<=650) {
  const size=await page.locator('.invitation-card').evaluate(card=>({height:card.offsetHeight,minHeight:parseFloat(getComputedStyle(card).minHeight),overflow:card.scrollHeight>card.clientHeight+1}));
  assert.equal(size.minHeight,900,'both mobile profiles use the same minimum frame height');
  assert.ok(size.height>=900 && !size.overflow,'mobile frame grows to fit all content without clipping');
 }
 if(page.viewportSize()?.width===573 && page.viewportSize()?.height===867) {
  const width=await page.locator('.invitation-card').evaluate(node=>node.getBoundingClientRect().width);
  assert.ok(width<=470,'Short mobile invitations must not expand beyond the shared design scale');
 }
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
 for(const viewport of [{width:1440,height:900},{width:1366,height:768},{width:390,height:844},{width:320,height:568},{width:844,height:390},{width:390,height:1000},{width:573,height:867}]) {
  const page=await browser.newPage({viewport,reducedMotion:'reduce'}); const errors=[];page.on('pageerror',e=>errors.push(e.message));
  let apiCalls=0;
  await page.route('**/api/dialogue/route',async route=>{apiCalls++;await route.fulfill({json:{responseNodeId:'invitation'}});});
  const baseUrl = new URL(process.env.UI_BASE_URL || 'http://127.0.0.1:8000');
  const runtimeFlow=await (await page.request.get(new URL('/src/data/dialogues/friend.vi.json',baseUrl).toString())).json();
  await page.goto(baseUrl.toString());
  await expect(page.locator('.default-visitor-screen')).toBeVisible();
  const intakeFit=await page.locator('.default-visitor-screen').evaluate(screen=>{
   const select=screen.querySelector('select').getBoundingClientRect(),button=screen.querySelector('[type=submit]').getBoundingClientRect();
   return {bottom:screen.getBoundingClientRect().bottom,height:innerHeight,gap:button.top-select.bottom};
  });
  assert.ok(intakeFit.bottom>=intakeFit.height-1,'intake background covers tall viewport');
  assert.ok(intakeFit.gap<=17,'start button stays close to relationship field');
  await expect(page.locator('.default-visitor-disclosure')).toHaveCount(0);
  await expect(page.locator('input[name="viewerName"]')).toHaveAttribute('required','');
  await expect(page.locator('select[name="viewerRelation"]')).toHaveAttribute('required','');
  await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
  await expect(page.locator('.default-visitor-screen')).toBeVisible();
  await page.locator('input[name="viewerName"]').fill('QA UI');
  await page.locator('select[name="viewerRelation"]').selectOption('ban');
  await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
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
  const defaultFlow=await (await page.request.get(new URL('/src/data/conversation.vi.json',baseUrl).toString())).json();
  await expect(page).toHaveTitle(profile.tabTitle);
  await assertChoicesAtBottom(page);
  const faviconPath = await page.locator('link[rel="icon"]').getAttribute('href');
  assert.equal(faviconPath, '/public/assets/invitation/graduation_cap_icon_source.png');
  assert.equal((await page.request.get(new URL(faviconPath, baseUrl).toString())).status(), 200);
  await page.locator('.choice-button').first().focus(); await page.keyboard.press('ArrowDown'); assert.equal(await page.locator('.choice-button').nth(1).evaluate(e=>e===document.activeElement),true);
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-dialogue-${viewport.width}.png`,fullPage:true});
  
  await page.getByLabel('Câu trả lời của bạn').fill('hi');
  await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await expect(page.locator('.dialogue-text')).toHaveText(defaultFlow.nodes.find(n=>n.id==='greet_custom_fallback').text);
  await expect(page.getByRole('button',{name:'Bỏ qua hội thoại'})).toHaveCount(0);
  await reachInvitation(page);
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
  await page.locator('.card-actions button:not(.download-invitation)').click();
  await expect(page.locator('.experience-toolbar button')).toHaveCount(4);
  const toolbarLabels = await page.locator('.experience-toolbar button').evaluateAll(nodes => nodes.map(n=>n.getAttribute('aria-label')));
  assert.deepEqual(toolbarLabels,['Home','Thiệp mời','Bãi giữ xe','Lời chúc tốt nghiệp']);
  assert.ok(await page.locator('.toolbar-label').evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().width<=1)),'toolbar captions must be visually hidden');
  const beforeQuick = await page.locator('#app').getAttribute('data-node-id');
  const panelBeforeQuick = await page.locator('.dialogue-panel').elementHandle();
  await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();
  await expect(page.locator('.invitation-card')).toBeVisible();
  const mapLink=page.locator('.location-link').filter({hasText:'Hội trường'}).first();
  await mapLink.click();
  await expect(page.locator('.map-image-dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.map-image-dialog')).not.toBeVisible();
  await expect(page.locator('.invitation-card')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('.invitation-card')).toHaveCount(0);
  assert.equal(await page.locator('#app').getAttribute('data-node-id'),beforeQuick);
  assert.equal(await page.evaluate(panel=>document.querySelector('.dialogue-panel')===panel,panelBeforeQuick),true);
  await expect(page.getByRole('button',{name:'Thiệp mời',exact:true})).toBeFocused();
  await page.getByRole('button',{name:'Bãi giữ xe',exact:true}).click();
  await expect(page.locator('.parking-location')).toHaveCount(4);
  await expect(page.locator('.parking-location').first()).toContainText('2.000 đ');
  await expect(page.locator('.parking-location').nth(2)).toContainText('Chưa có thông tin');
  await expect(page.locator('.parking-location').last()).toContainText('5.000 đ');
  await expect(page.locator('.parking-location a')).toHaveCount(4);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button',{name:'Bãi giữ xe',exact:true})).toBeFocused();
  assert.equal(await page.locator('#app').getAttribute('data-node-id'),beforeQuick);
  await expect(page.locator('.choice-button')).toHaveCount(3);
  await expect(page.locator('input, textarea')).toHaveCount(0);
  const toolbarGeometry=await page.locator('.experience-toolbar').evaluate(toolbar=>{
   const a=toolbar.getBoundingClientRect(),b=document.querySelector('.dialogue-panel').getBoundingClientRect();
   return {top:a.top,right:a.right,bottom:a.bottom,panelTop:b.top,buttons:[...toolbar.children].map(n=>({width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height}))};
  });
  assert.ok(toolbarGeometry.right<=viewport.width && toolbarGeometry.bottom<=toolbarGeometry.panelTop,'toolbar must stay above dialogue');
  assert.ok(toolbarGeometry.buttons.every(b=>b.width>=44&&b.height>=44));
  assert.ok(toolbarGeometry.buttons.every(b=>Math.abs(b.width-b.height)<1),'toolbar buttons must be square');
  const iconSizes=await page.locator('.toolbar-icon-viewport').evaluateAll(async viewports=>Promise.all(viewports.map(async viewport=>{
   const img=viewport.querySelector('img'); await img.decode();
   const a=viewport.getBoundingClientRect(),b=img.getBoundingClientRect();
   const canvas=document.createElement('canvas'); canvas.width=36; canvas.height=36;
   const context=canvas.getContext('2d'); context.drawImage(img,b.x-a.x,b.y-a.y,b.width,b.height);
   const data=context.getImageData(0,0,36,36).data;
   let left=36,right=-1,top=36,bottom=-1;
   for(let y=0;y<36;y++)for(let x=0;x<36;x++)if(data[(y*36+x)*4+3]>=32){left=Math.min(left,x);right=Math.max(right,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
   return {extent:Math.max(right-left+1,bottom-top+1),centerX:(left+right)/2,centerY:(top+bottom)/2};
  })));
  assert.ok(iconSizes.every(icon=>icon.extent>=35&&Math.abs(icon.centerX-17.5)<=1&&Math.abs(icon.centerY-17.5)<=1),'visible icon artwork should fill the same size and remain centered');
  if (process.env.SAVE_V3_PREVIEWS === '1' && [1440,390].includes(viewport.width) && viewport.height!==1000) {
   await mkdir('docs/phase-17-v3-integration-qa/previews',{recursive:true});
   await page.screenshot({path:`docs/phase-17-v3-integration-qa/previews/${profile.id}-${viewport.width}-post.png`,fullPage:true});
  }
  const callsBeforePost=apiCalls;
  await finishExperience(page);
  assert.equal(apiCalls,callsBeforePost,'post RSVP must not call JEV');
  await expect(page.locator('.continue-button')).toHaveCount(0);
  if(viewport.width===1440) {
   const flow=await (await page.request.get(new URL('/src/data/conversation.vi.json',baseUrl).toString())).json();
   for(const choiceId of ['maybe','no']) {
    await page.getByRole('button',{name:'Home',exact:true}).click();
    await reachInvitation(page);
    await page.locator('.card-actions button:not(.download-invitation)').click();
    const question=flow.nodes.find(n=>n.sceneId==='post_invitation_rsvp');
    const option=question.options.find(o=>o.id===choiceId);
    await page.getByRole('button',{name:option.label,exact:true}).click();
    assert.equal(await page.locator('#app').getAttribute('data-node-id'),option.next);
    await expect(page.locator('.dialogue-text')).toHaveText(flow.nodes.find(n=>n.id===option.next).text);
    await finishExperience(page);
    assert.equal(apiCalls,callsBeforePost);
   }
  }
  await page.reload();
  await expect(page.locator('.experience-toolbar')).toBeVisible();
  await expect(page.locator('.continue-button')).toHaveCount(0);
  await page.getByRole('button',{name:'Home',exact:true}).click();
  await expect(page.getByRole('button',{name:'Bỏ qua hội thoại'})).toHaveCount(0);
  await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();
  await expect(page.locator('.invitation-card')).toBeVisible();
  await page.locator('.card-actions button:not(.download-invitation)').click();
  await expect(page.locator('#app')).toHaveAttribute('data-node-id',runtimeFlow.postInvitationStartNodeId);
  assert.equal(await page.evaluate(()=>document.documentElement.classList.contains('invitation-active')),false,'replaying dialogue should restore the normal root background');
  assert.equal(await page.locator('#app').evaluate(app=>app.classList.contains('invitation-active')),false,'replaying dialogue should restore the normal app background');
  assert.doesNotMatch(await page.locator('#app').evaluate(app=>getComputedStyle(app).backgroundImage),/linear-gradient/i,'replaying dialogue should restore the normal app background');
  await page.getByRole('button',{name:'Home',exact:true}).click();
  const stableScene = await page.locator('.scene').elementHandle();
  const stablePanel = await page.locator('.dialogue-panel').elementHandle();
  const choiceFrameHeight=await page.locator('.dialogue-panel').evaluate(e=>e.getBoundingClientRect().height);
  await page.locator('.choice-button').first().click();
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
   const actualFirst=entries[0].getBoundingClientRect(),actualSecond=entries[1].getBoundingClientRect();
   if(actualSecond.top>actualFirst.top+2 && Math.abs(actualFirst.left-actualSecond.left)>1)throw Error('wrapped contacts must align with the first contact, not the label');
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
   if(viewport.width>=900||profile.id==='lina')assert.ok(contactLayout.inlineGap<6,`contact label and first number should flow together: gap=${contactLayout.inlineGap}px`);
   assert.ok(contactLayout.wrapped,`narrow contact list should wrap its second entry`);
   assert.ok(contactLayout.wrapGap<=2,`wrapped contacts should stay on adjacent lines: gap=${contactLayout.wrapGap}px`);
  }
  if (process.env.SAVE_UI_SCREENSHOTS === '1') await page.screenshot({path:`docs/v2-preview-${viewport.width}.png`,fullPage:true});
  console.log(`PASS ${viewport.width}x${viewport.height}: viewport fill, fixed dialogue frame/chevron, compact contacts, invitation fit`);
  await page.close();
 }
 const page=await browser.newPage({reducedMotion:'reduce'});
 await page.route('**/api/dialogue/route',async r=>{await new Promise(resolve=>setTimeout(resolve,300));try{await r.fulfill({json:{responseNodeId:'greet_custom_tease'}});}catch{}});
 await page.goto((process.env.UI_BASE_URL || 'http://127.0.0.1:8000')+'/#invitation');
 const visitorSessionKey=await submitDefaultIntake(page,'QA UI','ban');
 await expect(page.locator('.choice-list')).toBeVisible();
 await expect(page.locator('.invitation-card')).toHaveCount(0);
 await expect(page.locator('.skip-button')).toHaveCount(0);
 const profile=await (await page.request.get(new URL('/src/data/profile.json',page.url()).toString())).json();
 const flow=prepareFlow(readProfileData('dialogues/friend.vi.json',profile.id),defaultVisitorContext(profile.id,{name:'QA UI',relation:'ban',visitorSessionKey}));
  const timingPage=await browser.newPage({reducedMotion:'no-preference'});
  await timingPage.goto(process.env.UI_BASE_URL || 'http://127.0.0.1:8000');
  await submitDefaultIntake(timingPage);
  const question=timingPage.locator('.dialogue-text');
  const options=timingPage.locator('.choice-list');
  await expect(question).toHaveAttribute('aria-busy','true');
  await expect(options).toHaveClass(/choice-list--pending/);
  assert.deepEqual(await options.evaluate(node=>({visibility:getComputedStyle(node).visibility,inert:node.inert,ariaHidden:node.getAttribute('aria-hidden')})),{visibility:'hidden',inert:true,ariaHidden:'true'});
  await expect(question).not.toHaveAttribute('aria-busy','true',{timeout:5000});
  await expect(options).not.toHaveClass(/choice-list--pending/);
  await expect(options).toBeVisible();
  for(const control of await options.locator('button').all()) await expect(control).toBeVisible();
  await timingPage.close();
  console.log('PASS choices reveal together after the question finishes typing');
 // A separate completed-viewer fixture tests abort during an entitled replay.
 await page.evaluate(({flow,profile,visitorSessionKey})=>localStorage.setItem(`graduation:v3:${profile.id}:default-${visitorSessionKey}`,JSON.stringify({version:3,profileId:profile.id,recipientKey:'default',flowRevision:flow.contentRevision,currentNodeId:flow.completionNodeId,phase:'completed',invitationOpened:true,experienceCompleted:true,lastPostChoice:'yes'})),{flow,profile,visitorSessionKey});
 await page.reload();
 await page.getByRole('button',{name:'Home',exact:true}).click();
 await page.getByLabel('Câu trả lời của bạn').fill('test');
 await page.getByRole('button',{name:'Gửi',exact:true}).click();
 await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();
 await page.waitForTimeout(500);
 await expect(page.locator('.invitation-card')).toHaveCount(1);
 await page.keyboard.press('Escape');
 await page.getByRole('button',{name:'Home',exact:true}).click();
 await page.getByLabel('Câu trả lời của bạn').fill('test overlay');
 await page.getByRole('button',{name:'Gửi',exact:true}).click();
 await page.getByRole('button',{name:'Thiệp mời',exact:true}).click();
 await page.waitForTimeout(500);
 await page.keyboard.press('Escape');
 await expect(page.getByLabel('Câu trả lời của bạn')).toBeEnabled();
 assert.equal(await page.locator('#app').getAttribute('data-node-id'),flow.startNodeId);
 await page.close();
 console.log('PASS first visit hash gate, icon-only replay quick view and pending request cancellation');
 for(const failAnimation of [false,true]) {
  const animated=await browser.newPage({reducedMotion:'no-preference'});
  const errors=[]; animated.on('pageerror',e=>errors.push(e.message));
  await animated.addInitScript(failAnimation=>{
   if(failAnimation) Element.prototype.animate=()=>{throw Error('animation unavailable');};
  },failAnimation);
  await animated.goto(process.env.UI_BASE_URL || 'http://127.0.0.1:8000');
  const animatedVisitorKey=await submitDefaultIntake(animated);
  await animated.evaluate(({flow,profile,visitorSessionKey})=>localStorage.setItem(`graduation:v3:${profile.id}:default-${visitorSessionKey}`,JSON.stringify({version:3,profileId:profile.id,recipientKey:'default',flowRevision:flow.contentRevision,currentNodeId:flow.invitationNodeId,phase:'invitation_story',invitationOpened:false,experienceCompleted:false,lastPostChoice:null})),{flow,profile,visitorSessionKey:animatedVisitorKey});
  await animated.reload();
  await animated.locator('.card-actions button:not(.download-invitation)').evaluate(button=>{button.click();button.click();});
  await expect(animated.locator('.experience-toolbar button')).toHaveCount(4);
  assert.equal(await animated.locator('#app').getAttribute('data-node-id'),flow.postInvitationStartNodeId);
  assert.deepEqual(errors,[]);
  await animated.close();
 }
 console.log('PASS animation success/failure and double click advance once');
} finally {await browser.close();}
