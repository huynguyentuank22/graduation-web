import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {randomBytes,randomUUID,createHmac} from 'node:crypto';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {readProfileData} from '../server/profile.js';
import {defaultContext,prepareFlow} from '../src/dialogue/personalization.js';
import {supabaseClient,result} from '../server/supabase.js';

const hosted=process.argv.includes('--hosted'),run=randomBytes(12).toString('hex'),servers=[],createdIds=[],rateSecret=randomBytes(32).toString('hex');
const db=hosted?supabaseClient():null,email=`qa-wish-${run}@example.invalid`,password=randomBytes(24).toString('base64url')+'Aa1!',createdNonces=[];
let actor,browser;
try{
 if(hosted){const created=await db.auth.admin.createUser({email,password,email_confirm:true});if(created.error)throw Error('Fixture auth setup failed');actor=created.data.user.id;await result(db.from('admin_memberships').insert(['huy','lina'].map(profile_id=>({profile_id,user_id:actor,role:'editor'}))));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 await mkdir('private/qa-previews',{recursive:true});
 for(const [index,profile] of ['huy','lina'].entries()){
  const port=8072+index,base=`http://127.0.0.1:${port}`;
  const server=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(port),INVITATION_PROFILE:profile,WISH_RATE_SECRET:rateSecret},stdio:'ignore'});servers.push(server);
  for(let i=0;i<100;i++){try{if((await fetch(base)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
  const context={...defaultContext(profile),recipientKey:'qa-wish',tokens:{...defaultContext(profile).tokens,name:'chị Linh'}},flow=prepareFlow(readProfileData('dialogues/friend.vi.json',profile),context);
  let mockRows=[],postBody,forceError=false,forceStatus=503,firstGet=true;
  const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/api/invitation-context*',r=>r.fulfill({json:context}));
  page.on('request',r=>{if(r.url()===base+'/api/wishes'&&r.method()==='POST'){postBody=r.postDataJSON();if(postBody.clientNonce)createdNonces.push(postBody.clientNonce);}});
  if(!hosted)await page.route('**/api/wishes*',r=>{
   const req=r.request(),url=new URL(req.url()),body=req.postDataJSON();
   if(forceError)return r.fulfill({status:forceStatus,json:{error:'fixture'}});
   if(req.method()==='GET'){const offset=Number(url.searchParams.get('cursor'))||0,rows=mockRows.filter(w=>w.status==='published'),page={items:rows.slice(offset,offset+12).map(w=>Object.fromEntries(['id','message','color','anonymous','author','createdAt','updatedAt'].map(k=>[k,w[k]]))),nextCursor:rows.length>offset+12?String(offset+12):null};if(firstGet){firstGet=false;return new Promise(resolve=>setTimeout(()=>resolve(r.fulfill({json:page})),1200));}return r.fulfill({json:page});}
   if(url.searchParams.get('action')==='mine')return r.fulfill({json:mockRows.find(w=>w.id===body.id)});
   const existing=req.method()==='PATCH'?mockRows.find(w=>w.id===body.id):null;
   const row={id:existing?.id||randomUUID(),...body,senderContext:existing?.senderContext||{source:'recipient',name:'chị Linh',relation:'chị'},author:body.anonymous?'Ẩn danh':body.displayName,createdAt:existing?.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString(),status:existing?.status||'published',version:(existing?.version||0)+1};
   mockRows=mockRows.filter(w=>w.id!==row.id);mockRows.push(row);return r.fulfill({json:row});
  });
  // First visit cannot reveal the fourth utility via hash.
  await page.goto(base+'/#wishes');await expect(page.locator('.toolbar-button')).toHaveCount(0);
  await page.evaluate(({profile,flow})=>localStorage.setItem(`graduation:v3:${profile}:qa-wish`,JSON.stringify({version:3,profileId:profile,recipientKey:'qa-wish',flowRevision:flow.compatibleContentRevisions[0],currentNodeId:flow.startNodeId,phase:'pre_dialogue',invitationOpened:true,experienceCompleted:true,routingHistory:[]})),{profile,flow});
  await page.reload();await expect(page.locator('.toolbar-button')).toHaveCount(4);
  const start=await page.locator('#app').getAttribute('data-node-id'),wishButton=page.getByRole('button',{name:'Lời chúc tốt nghiệp',exact:true});
  for(const width of [320,390,1440]){await page.setViewportSize({width,height:width===320?568:900});const boxes=await page.locator('.toolbar-button').evaluateAll(ns=>ns.map(n=>{const b=n.getBoundingClientRect();return {x:b.x,w:b.width,h:b.height,right:b.right};}));assert.ok(boxes.every(b=>b.x>=0&&b.right<=width&&b.w>=44&&b.h>=44));}
  await page.setViewportSize({width:390,height:844});await wishButton.click();
  const dialog=page.locator('.guestbook-dialog');await expect(dialog).toBeVisible();
  const compactHeader=await dialog.evaluate(d=>({height:d.querySelector('.guestbook-header').getBoundingClientRect().height,closeHeight:d.querySelector('.guestbook-header button').getBoundingClientRect().height}));
  assert.ok(compactHeader.height<=100&&compactHeader.closeHeight>=44,'compact mobile header preserves a usable close target');
  await expect(page.getByRole('radio',{name:'Gửi ẩn danh'})).toBeChecked();
  await page.getByRole('radio',{name:'Ký tên',exact:true}).check();await expect(page.getByRole('textbox',{name:'Tên hiển thị',exact:true})).toHaveValue('chị Linh');
  await page.getByRole('textbox',{name:'Tên hiển thị',exact:true}).fill('Linh QA');
  if(profile==='lina')await page.getByRole('radio',{name:'Gửi ẩn danh'}).check();
  await page.getByRole('radio',{name:'Tím',exact:true}).check();
  assert.ok(await dialog.evaluate(d=>d.querySelector('.wish-composer').compareDocumentPosition(d.querySelector('.wish-board')) & Node.DOCUMENT_POSITION_FOLLOWING));
  const message=page.getByRole('textbox',{name:/Bạn muốn nhắn điều gì/});await message.fill('Chúc mừng! <img src=x onerror=alert(1)>\nMột hành trình thật vui!');
  if(!hosted){forceError=true;await page.getByRole('button',{name:'Ghim lời chúc',exact:true}).click();await expect(dialog).toContainText('Chưa thực hiện được');await expect(message).toHaveValue(/Chúc mừng/);forceError=false;await page.getByRole('button',{name:'Gửi lại thao tác đang chờ',exact:true}).click();}
  else await page.getByRole('button',{name:'Ghim lời chúc',exact:true}).click();
  await expect(dialog).toContainText('Lời chúc đã được ghim lên bảng rồi nè!');
  await expect(dialog).not.toContainText('Nội dung không tự xóa sau 90 ngày');
  await expect(page.getByRole('button',{name:'Gửi lại thao tác đang chờ',exact:true})).toHaveCount(0);
  const adjacent=await dialog.evaluate(d=>{const a=d.querySelector('[type=submit]').getBoundingClientRect(),b=d.querySelector('.wish-owned button').getBoundingClientRect();return {a:{top:a.top,right:a.right},b:{top:b.top,left:b.left}};});
  assert.ok(Math.abs(adjacent.a.top-adjacent.b.top)<=2&&adjacent.b.left>=adjacent.a.right,JSON.stringify(adjacent));
  assert.equal(postBody.color,'purple');
  assert.equal(postBody.anonymous,profile==='lina');assert.equal(postBody.displayName,profile==='lina'?null:'Linh QA');
  await expect(page.locator('.wish-note')).toHaveCount(1);
  let row;
  if(hosted){
   row=await result(db.from('graduation_wishes').select('id,anonymous,display_name,status,version').eq('profile_id',profile).eq('client_nonce',postBody.clientNonce).single());createdIds.push(row.id);assert.equal(row.status,'published');assert.equal(row.display_name,postBody.displayName);
   const secondBase=`http://127.0.0.1:${8074+index}`;
   servers.push(spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:String(8074+index),INVITATION_PROFILE:profile,WISH_RATE_SECRET:rateSecret},stdio:'ignore'}));
   for(let i=0;i<100;i++){try{if((await fetch(secondBase)).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
   const post=body=>fetch(secondBase+'/api/wishes',{method:'POST',headers:{Origin:secondBase,'Content-Type':'application/json'},body:JSON.stringify(body)});
   const duplicate=await post(postBody);assert.equal(duplicate.status,200);assert.equal((await duplicate.json()).id,row.id);
   assert.equal((await post({...postBody,clientNonce:randomUUID()})).status,429,'shared SQL cooldown across server processes');
   assert.equal((await post({...postBody,editToken:randomBytes(32).toString('base64url')})).status,409);
   const anon=supabaseClient({auth:true});assert.ok((await anon.from('graduation_wishes').select('id')).error);assert.ok((await anon.rpc('invitation_wish_list',{p_profile:profile,p_limit:12})).error);
  }
  else row=mockRows[0];
  await page.screenshot({path:`private/qa-previews/guestbook-${profile}-sent.png`,fullPage:true});
  await page.keyboard.press('Escape');await expect(wishButton).toBeFocused();await expect(page.locator('#app')).toHaveAttribute('data-node-id',start);
  // Existing admin, lazy pane, not an independent public admin site.
  const admin=await browser.newPage();
  if(!hosted)await admin.route('**/api/admin*',r=>{const u=new URL(r.request().url()),action=u.searchParams.get('action');
   if(action==='me')return r.fulfill({json:{email:'qa@example.invalid',memberships:[{profile_id:profile,role:'editor'}],trackingEnabled:true}});
   if(action==='wishes')return r.fulfill({json:{items:mockRows.filter(w=>w.status===(u.searchParams.get('status')||'published')),nextCursor:null,role:'editor'}});
   if(action==='wish-moderate'){const b=r.request().postDataJSON();mockRows[0].status=b.status;mockRows[0].version++;return r.fulfill({json:mockRows[0]});}
   return r.fulfill({json:action==='recipients'?{combined:true,rows:[],count:0,page:0,role:'editor'}:{total:0,opened:0,anonymous:{}}});
  });
  await admin.goto(base+'/admin');
  if(hosted){await admin.getByLabel('Email',{exact:true}).fill(email);await admin.getByLabel('Mật khẩu',{exact:true}).fill(password);await admin.getByRole('button',{name:'Đăng nhập',exact:true}).click();await expect(admin.getByLabel('Website',{exact:true})).toBeVisible();await admin.getByLabel('Website',{exact:true}).selectOption(profile);}
  await admin.getByRole('button',{name:'Lời chúc',exact:true}).click();
  await expect(admin.locator('dialog')).toContainText('Chúc mừng!');
  if(!hosted)await expect(admin.locator('dialog')).toContainText('Tên theo link cá nhân: chị Linh');
  admin.on('dialog',()=>{throw Error('Moderation must not require a browser prompt');});
  await admin.locator('dialog').getByRole('button',{name:'Ẩn',exact:true}).click();
  await expect(admin.locator('dialog')).not.toContainText('Chúc mừng!');
  await page.getByRole('button',{name:'Lời chúc tốt nghiệp',exact:true}).click();await expect(page.locator('.wish-note')).toHaveCount(0);
  await admin.getByLabel('Hiển thị',{exact:true}).selectOption('hidden');await expect(admin.locator('dialog')).toContainText('Chúc mừng!');
  await admin.locator('dialog').getByRole('button',{name:'Công khai',exact:true}).click();await expect(admin.locator('dialog')).not.toContainText('Chúc mừng!');
  if(!hosted){
   await admin.getByLabel('Hiển thị',{exact:true}).selectOption('published');
   await admin.locator('dialog').getByRole('button',{name:'Giữ riêng',exact:true}).click();
   await expect(admin.locator('dialog')).not.toContainText('Chúc mừng!');
   await admin.getByLabel('Hiển thị',{exact:true}).selectOption('pending');
   await expect(admin.locator('dialog')).toContainText('Chúc mừng!');
   await admin.locator('dialog').getByRole('button',{name:'Công khai',exact:true}).click();
   await expect(admin.locator('dialog')).not.toContainText('Chúc mừng!');
  }
  await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.locator('.wish-note')).toHaveCount(1);
  await expect(page.locator('.wish-note')).not.toContainText('Tên theo link cá nhân');
  await expect(page.locator('.wish-note')).toContainText('<img src=x onerror=alert(1)>');assert.equal(await page.locator('.wish-message img').count(),0);
  await page.screenshot({path:`private/qa-previews/guestbook-${profile}-mobile.png`,fullPage:true});
  await page.setViewportSize({width:1440,height:900});await page.screenshot({path:`private/qa-previews/guestbook-${profile}-desktop.png`,fullPage:true});
  const layout=await dialog.evaluate(d=>{const form=d.querySelector('.wish-composer'),b=form.getBoundingClientRect(),submit=form.querySelector('[type=submit]').getBoundingClientRect();return {paper:form.querySelectorAll('.wish-paper-art > span').length,width:b.width,submitWidth:submit.width,backgroundImage:d.style.backgroundImage,header:d.querySelector('.guestbook-header p')?.textContent};});
  assert.equal(layout.paper,9);assert.ok(layout.width<=620&&layout.submitWidth<layout.width*.6);assert.equal(layout.backgroundImage,'');assert.ok(layout.header);
  assert.ok(await dialog.locator('.guestbook-header').evaluate(n=>n.getBoundingClientRect().height<=86),'desktop header stays compact');
  await page.getByRole('button',{name:'Sửa lời chúc của mình',exact:true}).click();await expect(message).toHaveValue(/Một hành trình thật vui!/);await expect(message).toBeEnabled();await message.fill('Chúc mừng lần nữa!');await page.getByRole('button',{name:'Lưu lời chúc',exact:true}).click();
  await expect(dialog).toContainText('Lời chúc đã được ghim lên bảng rồi nè!');await expect(page.locator('.wish-note')).toHaveCount(1);
  if(hosted){const after=await result(db.from('graduation_wishes').select('status,version').eq('id',row.id).single());assert.deepEqual(after,{status:'published',version:4});}
  await page.keyboard.press('Escape');await page.reload();await page.getByRole('button',{name:'Lời chúc tốt nghiệp',exact:true}).click();await page.getByRole('button',{name:'Sửa lời chúc của mình',exact:true}).click();await expect(message).toHaveValue('Chúc mừng lần nữa!');
  if(!hosted){
   const olderId=mockRows[0].id,second={id:randomUUID(),message:'Lời chúc thứ hai',anonymous:true,displayName:null,author:'Ẩn danh',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'published',version:1,editToken:'b'.repeat(43)};
   mockRows.push(second);
   await page.evaluate(({profile,id,editToken})=>{const key=`graduation:wishes:${profile}`,value=JSON.parse(localStorage.getItem(key));value.owned.push({id,editToken});localStorage.setItem(key,JSON.stringify(value));},{profile,id:second.id,editToken:second.editToken});
   await page.reload();await page.getByRole('button',{name:'Lời chúc tốt nghiệp',exact:true}).click();
   await expect(page.getByRole('button',{name:'Sửa lời chúc của mình',exact:true})).toHaveCount(1);
   await page.getByRole('button',{name:'Sửa lời chúc của mình',exact:true}).click();await expect(page.locator('.wish-picker-item')).toHaveCount(2);
   const oldEntry=page.locator('.wish-picker-item').filter({hasText:'Chúc mừng lần nữa!'});await expect(oldEntry).toBeEnabled();await oldEntry.click();
   await expect(message).toHaveValue('Chúc mừng lần nữa!');await message.fill('Đã sửa bài cũ');await page.getByRole('button',{name:'Lưu lời chúc',exact:true}).click();await expect(message).toHaveValue('');
   assert.equal(mockRows.find(w=>w.id===olderId).message,'Đã sửa bài cũ');assert.equal(mockRows.find(w=>w.id===second.id).message,'Lời chúc thứ hai');
   await page.getByRole('button',{name:'Sửa lời chúc của mình',exact:true}).click();
   const newerEntry=page.locator('.wish-picker-item').filter({hasText:'Lời chúc thứ hai'});await expect(newerEntry).toBeEnabled();await newerEntry.click();await expect(message).toHaveValue('Lời chúc thứ hai');
   await page.getByRole('button',{name:'Hủy sửa',exact:true}).click();
   mockRows=Array.from({length:105},(_,i)=>({id:randomUUID(),message:i===0?('Lời chúc dài. '.repeat(38)).slice(0,490):`QA ${i}`,anonymous:true,author:'Ẩn danh',createdAt:new Date().toISOString(),updatedAt:new Date().toISOString(),status:'published'}));
   await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(page.locator('.wish-note')).toHaveCount(12);
   await page.getByRole('button',{name:'Xem thêm lời chúc cũ',exact:true}).click();await expect(page.locator('.wish-note')).toHaveCount(24);
   await page.setViewportSize({width:320,height:568});
   assert.equal(await page.locator('.wish-list').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),1);
   await page.screenshot({path:`private/qa-previews/guestbook-${profile}-320-many.png`,fullPage:true});
   await page.setViewportSize({width:1440,height:900});
   assert.equal(await page.locator('.wish-list').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').length),2);
   await expect.poll(()=>page.locator('.wish-note').evaluateAll(ns=>{const a=ns[0].getBoundingClientRect(),b=ns[1].getBoundingClientRect(),c=ns[2].getBoundingClientRect();return c.top<a.bottom&&Math.abs(c.top-b.bottom-16)<2;})).toBe(true);
   forceError=true;forceStatus=404;await page.getByRole('button',{name:'Refresh',exact:true}).click();await expect(dialog).toContainText('Chưa kết nối được bảng lưu bút.');forceError=false;
  }
  assert.deepEqual(errors,[]);await page.close();await admin.close();
  console.log(`PASS ${hosted?'hosted DB':'mock API'} guestbook ${profile}: gate, toolbar, prefill, send, admin publish, literal text, owner edit/reload`);
 }
}finally{
 await browser?.close();servers.forEach(s=>s.kill());
 if(hosted){
  // Also find requests whose HTTP ack may have been lost before createdIds updated.
  // Only nonce IDs from this test are used for wish deletion below.
  if(createdNonces.length)await result(db.from('graduation_wishes').delete().in('client_nonce',createdNonces));
  const source=createHmac('sha256',rateSecret).update(`guestbook-rate-v1:${Math.floor(Date.now()/86400000)}:127.0.0.1`).digest('hex');await result(db.from('wish_rate_limits').delete().eq('source_hash',source));
  if(actor){await result(db.from('admin_audit_events').delete().eq('actor_id',actor));await result(db.from('admin_memberships').delete().eq('user_id',actor));await db.auth.admin.deleteUser(actor);}
 }
}
