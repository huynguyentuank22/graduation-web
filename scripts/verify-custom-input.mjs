import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {defaultContext} from '../src/dialogue/personalization.js';
import assert from 'node:assert/strict';
import {readProfileData} from '../server/profile.js';
import {prepareFlow} from '../src/dialogue/personalization.js';

const servers=['huy','lina'].map((profile,i)=>spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(8066+i),INVITATION_PROFILE:profile},stdio:'ignore'}));
let browser;
async function beginDefault(page,profile,flow,state){
 await page.goto(`http://127.0.0.1:${profile==='huy'?8066:8067}`);
 await page.locator('input[name="viewerName"]').fill(`QA ${profile}`);
 await page.locator('select[name="viewerRelation"]').selectOption('ban');
 await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
 const visitorSessionKey=await page.evaluate(profile=>JSON.parse(sessionStorage.getItem(`graduation:default-visitor:${profile}`)).visitorSessionKey,profile);
 await page.evaluate(({profile,visitorSessionKey,flow,state})=>localStorage.setItem(`graduation:v3:${profile}:default-${visitorSessionKey}`,JSON.stringify({version:3,profileId:profile,recipientKey:'default',flowRevision:flow.contentRevision,...state})),{profile,visitorSessionKey,flow,state});
 await page.reload();
 return visitorSessionKey;
}
try{
 for(const port of [8066,8067])for(let i=0;i<80;i++){try{if((await fetch(`http://127.0.0.1:${port}`)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 for(const [i,profile] of ['huy','lina'].entries()){
  const page=await browser.newPage(),events=[];let pending;
  const context={...defaultContext(profile),trackingEnabled:true};
  const flow=prepareFlow(readProfileData('dialogues/friend.vi.json',profile),context);
  await page.route('**/api/invitation-context*',r=>r.fulfill({json:context}));
  await page.route('**/api/interaction',r=>{const b=r.request().postDataJSON();if(b.events)events.push(...b.events);return r.fulfill({json:b.action==='start'?{sessionId:'11111111-1111-4111-8111-111111111111',token:'a'.repeat(43)}:{}});});
  await page.route('**/api/dialogue/route',r=>{pending=r;});
  const visitorSessionKey=await beginDefault(page,profile,flow,{currentNodeId:'greeting',phase:'pre_dialogue',invitationOpened:true,experienceCompleted:true,routingHistory:[]});
  await page.getByRole('textbox').fill('<img src=x onerror=window.inputXss=1>');
  await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await expect.poll(()=>events.filter(e=>e.type==='custom_input').length).toBe(1);
  assert.equal(events.find(e=>e.type==='custom_input').inputText,'<img src=x onerror=window.inputXss=1>');
  assert.ok(pending,'input must be persisted while classification is pending');
  const first=events.find(e=>e.type==='custom_input');
  await pending.fulfill({json:{responseNodeId:'greet_custom_friendly',outcome:'classified'}});
  await expect.poll(()=>events.find(e=>e.type==='input_result'&&e.details.inputEventId===first.eventId)?.details.outcome).toBe('classified');
  await expect(page.locator('#app')).toHaveAttribute('data-node-id','greet_custom_friendly');
  await page.getByRole('button',{name:'Home',exact:true}).click();
  await page.getByRole('textbox').fill('cancel fixture');await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await expect.poll(()=>events.filter(e=>e.type==='custom_input').length).toBe(2);
  const second=events.filter(e=>e.type==='custom_input')[1];
  await page.getByRole('button',{name:'Home',exact:true}).click();
  await expect.poll(()=>events.find(e=>e.type==='input_result'&&e.details.inputEventId===second.eventId)?.details.outcome).toBe('cancelled');
  assert.equal(events.filter(e=>e.type==='input_result'&&e.details.inputEventId===first.eventId).length,1);
  await pending.abort().catch(()=>{});
  await page.getByRole('textbox').fill('guestbook cancellation fixture');await page.getByRole('button',{name:'Gửi',exact:true}).click();
  await expect.poll(()=>events.filter(e=>e.type==='custom_input').length).toBe(3);
  const third=events.filter(e=>e.type==='custom_input')[2];
  await page.route('**/api/wishes*',r=>r.fulfill({json:{items:[],nextCursor:null}}));
  await page.getByRole('button',{name:'Lời chúc tốt nghiệp',exact:true}).click();
  await expect.poll(()=>events.find(e=>e.type==='input_result'&&e.details.inputEventId===third.eventId)?.details.outcome).toBe('cancelled');
  await page.keyboard.press('Escape');await expect(page.getByRole('textbox')).toBeEnabled();
  await expect(page.locator('#app')).toHaveAttribute('data-node-id','greeting');
  await pending.abort().catch(()=>{});
  const end=flow.nodes.find(n=>n.id===flow.completionNodeId);
  // Use a new page because the init fixture deliberately starts at greeting on reload.
  await page.close();
  for(const viewport of [{width:800,height:900},{width:390,height:844}])for(const variant of end.variants){
  const variantPage=await browser.newPage({viewport});
  const views=[];
  await variantPage.route('**/api/invitation-context*',r=>r.fulfill({json:context}));
  await variantPage.route('**/api/interaction',r=>{const b=r.request().postDataJSON();views.push(...(b.events||[]));return r.fulfill({json:b.action==='start'?{sessionId:'11111111-1111-4111-8111-111111111111',token:'a'.repeat(43)}:{}});});
  const variantVisitorKey=await beginDefault(variantPage,profile,flow,{currentNodeId:end.id,phase:'completed',invitationOpened:true,experienceCompleted:true,routingHistory:variant.whenVisited});await expect.poll(()=>views.find(e=>e.type==='node_view')?.details.sourceNodeId).toBe(variant.id);
  await expect(variantPage.locator('.dialogue-end-note')).toHaveText('Hết òi, quay lại từ đầu nha');
  assert.ok(await variantPage.locator('.dialogue-end-note').evaluate(n=>{
   const content=n.parentElement,box=content.getBoundingClientRect(),note=n.getBoundingClientRect();
   const icon=n.querySelector('img').getBoundingClientRect(),label=n.querySelector('span').getBoundingClientRect();
   const reference=document.createElement('button');reference.className='primary-button continue-button';reference.style.visibility='hidden';const img=n.querySelector('img').cloneNode();img.className='next-icon';reference.append(img);content.append(reference);const expected=img.getBoundingClientRect();reference.remove();
   return n.tagName==='BUTTON'&&n.tabIndex===0&&icon.left>=label.right&&label.left>=box.left
    && Math.abs(icon.right-expected.right)<1&&Math.abs(icon.bottom-expected.bottom)<1&&icon.width===expected.width&&icon.height===expected.height
    && Math.abs(label.right-note.left)<1
    && Math.abs((label.top+label.height/2)-(icon.top+icon.height/2))<1
    && Math.abs(note.right-(box.right-12))<1&&Math.abs(note.bottom-(box.bottom-8))<1;
  }),'end note is a bottom-right replay button with its icon on the right and no text overlap');
  await expect(variantPage.locator('.end-note-icon')).toHaveAttribute('src',/next_indicator_source\.png$/);
  const replayButton=variantPage.getByRole('button',{name:'Hết òi, quay lại từ đầu nha',exact:true});
  if(viewport.width===390){await replayButton.focus();await variantPage.keyboard.press('Enter');}else await replayButton.click();
  await expect(variantPage.locator('.dialogue-end-note')).toHaveCount(0);
  await expect(variantPage.locator('#app')).toHaveAttribute('data-node-id',flow.startNodeId);
  await expect(variantPage.getByRole('button',{name:'Home',exact:true})).toBeVisible();
  assert.equal(await variantPage.evaluate(({profile,visitorSessionKey})=>JSON.parse(localStorage.getItem(`graduation:v3:${profile}:default-${visitorSessionKey}`)).experienceCompleted,{profile,visitorSessionKey:variantVisitorKey}),true);
  await variantPage.close();
  }
 }
 const page=await browser.newPage();
 await page.route('**/api/admin?**',r=>{
  const action=new URL(r.request().url()).searchParams.get('action');
  const row={session_id:'test-session',sequence:1,input_node_id:'greet_input',input_text:'<img src=x onerror=window.inputXss=1>',received_at:'2026-11-17T01:00:00Z',source:'default'};
  const json=action==='me'?{email:'test@example.invalid',memberships:[{profile_id:'huy',role:'viewer'}],trackingEnabled:true}:action==='recipients'?{combined:true,rows:[{id:'11111111-1111-4111-8111-111111111111',source:'default',viewer_name:'<img src=x onerror=window.visitorXss=1>',viewer_relation:'em',started_at:'2026-11-17T01:00:00Z',last_seen_at:'2026-11-17T01:01:00Z',completed:false}],count:1,page:0,role:'viewer'}:action==='custom-inputs'?{rows:[{...row,result:{outcome:'cancelled'}}]}:action==='session-detail'?{historyVersion:2,initialEvent:{type:'node_view',node_id:'greeting',initial:true,received_at:'2026-11-17T01:00:00Z'},flow:{nodes:[{id:'greeting',text:'Hello An!',options:[{id:'friendly',label:'Tôi vẫn ổn!'}]},{id:'greet_friendly',text:'Mình có tin vui!'}]},events:[{...row,type:'custom_input'},{...row,type:'transition',from_node_id:'greeting',node_id:'greet_friendly',option_id:'friendly'},{...row,event_id:'test',type:'node_view',from_node_id:'experience_complete',node_id:'experience_complete',details:{sourceNodeId:'end_yes'}}]}:{anonymous:{}};
  return r.fulfill({json});
 });
 await page.goto('http://127.0.0.1:8066/admin');
 await expect(page.getByRole('button',{name:'Câu tự nhập',exact:true})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Xuất CSV link cá nhân',exact:true})).toHaveCount(0);
 await page.locator('tbody').getByRole('button',{name:'Lịch sử',exact:true}).click();await expect(page.locator('dialog').last()).toContainText('Hello An!');await expect(page.locator('dialog').last()).toContainText('<img src=x onerror=window.inputXss=1>');assert.equal(await page.evaluate(()=>window.inputXss),undefined);await expect(page.locator('dialog img')).toHaveCount(0);await expect(page.locator('dialog').last()).toContainText('Tôi vẫn ổn!');await expect(page.locator('dialog').last()).toContainText('Mình có tin vui!');await expect(page.locator('dialog').last()).toContainText('Không đủ dữ liệu để khôi phục nội dung lời thoại này.');await expect(page.locator('dialog').last()).not.toContainText('Chi tiết kỹ thuật');
 await page.locator('dialog').last().getByRole('button',{name:'Đóng',exact:true}).click();
 const visitors=page.locator('tbody');await expect(visitors).toContainText('<img src=x onerror=window.visitorXss=1>');await expect(visitors).toContainText('junior');
 assert.equal(await page.evaluate(()=>window.visitorXss),undefined);await expect(visitors.locator('img')).toHaveCount(0);
 console.log('Custom input submission before routing and safe admin rendering passed.');
}finally{await browser?.close();servers.forEach(server=>server.kill());}
