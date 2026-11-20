import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

// Artificial latency makes request dependencies and stale responses deterministic.
const server=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:'8065'},stdio:'ignore'});
let browser;
try {
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:8065')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 const page=await browser.newPage();
 const calls=[],pending=[];let summaryMode='hold',listMode='normal',loggedIn=true,adminWish=null;
 const membership={email:'qa@example.invalid',memberships:[{profile_id:'lina',role:'owner'},{profile_id:'huy',role:'owner'}],trackingEnabled:true};
 const counts=profile=>({total:profile==='lina'?2:3,sent:0,unsent:profile==='lina'?2:3,opened:0,invitation:0,completed:0,yes:0,maybe:0,no:0,active:0,activeSent:0,sentRsvp:{base:0,yes:0,maybe:0,no:0},anonymous:{visits:0,invitation:0,completed:0,yes:0,maybe:0,no:0,openedRsvp:{base:0,yes:0,maybe:0,no:0}}});
 const row=(profile,name)=>({id:'11111111-1111-4111-8111-111111111111',profile_id:profile,code:'qa',name,dialogue_type:'friend',active:true,version:1,sent_at:null});
 const release=async item=>{try{await item.route.fulfill(item.error?{status:503,json:{error:'Test failure'}}:{json:item.json});}catch{/* Aborted requests must never update UI. */}};
 await page.route('**/api/admin?**',async route=>{
  const url=new URL(route.request().url()),action=url.searchParams.get('action'),profile=url.searchParams.get('profile'),search=url.searchParams.get('search')||'';
  calls.push({action,profile,search,page:url.searchParams.get('page'),pageSize:url.searchParams.get('pageSize')});
  if(action==='me')return route.fulfill(loggedIn?{json:membership}:{status:401,json:{error:'Sign in'}});
  if(action==='login'){loggedIn=true;return route.fulfill({json:{ok:true,...membership}});}
  if(action==='logout'){loggedIn=false;return route.fulfill({json:{ok:true}});}
  if(action==='wishes')return route.fulfill({json:{items:adminWish?[adminWish]:[],nextCursor:null,role:'owner'}});
  if(action==='wish-create'){const body=route.request().postDataJSON();assert.equal(body.anonymous,false);assert.equal(body.displayName,'Admin QA');assert.equal(body.color,'pink');assert.equal(body.displayDate,'17/11/26');assert.equal(body.displayTime,'09:30');adminWish={...body,id:'33333333-3333-4333-8333-333333333333',author:body.displayName,status:'published',version:1,createdAt:'2026-11-18T04:00:00Z',createdByAdmin:true};return route.fulfill({json:adminWish});}
  if(action==='audit')return route.fulfill({json:{rows:[{action:'update_recipient',actor_email:'qa@example.invalid',created_at:'2026-11-18T04:00:00Z',changes:{before:{name:'An'},after:{name:'<b>An mới</b>'}}}]}});
  if(action==='summary'){
   const item={route,json:counts(profile),error:summaryMode==='fail'};
   item.json.sinceRelease={...item.json};item.json.statisticsStartedAt='2026-11-16T16:52:00Z';
   if(summaryMode==='hold'){pending.push(item);return;}
   return release(item);
  }
  if(action==='recipients'){
   if(listMode==='pages'){
    const size=Number(url.searchParams.get('pageSize')),page=Number(url.searchParams.get('page'));
    const rows=Array.from({length:268},(_,i)=>({...row(profile,`Page guest ${i}`),id:`qa-${i}`})).slice(page*size,(page+1)*size);
    return route.fulfill({json:{combined:true,rows,count:268,page,pageSize:size,role:'owner'}});
   }
   if(listMode==='fail')return route.fulfill({status:503,json:{error:'List test failure'}});
   const source=url.searchParams.get('source');
   const visitor={id:'22222222-2222-4222-8222-222222222222',source:'default',viewer_name:'Khách tự khai',viewer_relation:'em',completed:false,invitation_opened:true,last_seen_at:'2026-11-18T00:00:00Z'};
   const rows=source==='default'?[visitor]:source==='recipient'?[row(profile,search||`${profile} guest`)]:[visitor,row(profile,search||`${profile} guest`)];
   const json={combined:true,rows,count:rows.length,page:0,role:'owner'};
   if(listMode==='hold'){pending.push({route,json});return;}
   return route.fulfill({json});
  }
  return route.fulfill({json:{ok:true}});
 });
 await page.goto('http://127.0.0.1:8065/admin');
 await expect(page.locator('tbody')).toContainText('lina guest');
 await expect(page.locator('tbody')).toContainText('Khách tự khai');
 const defaultRow=page.locator('tbody tr').filter({hasText:'Khách tự khai'});
 await expect(defaultRow).toContainText('Tự khai · Em');await expect(defaultRow).toContainText('junior');await expect(defaultRow).toContainText('Link mặc định');await expect(defaultRow).toContainText('Đã mở thiệp');
 await expect(defaultRow.getByRole('button',{name:'Lịch sử'})).toBeVisible();await expect(defaultRow.getByRole('button',{name:'Sửa'})).toHaveCount(0);
 await expect(page.getByRole('button',{name:'Khách link mặc định'})).toHaveCount(0);
 await page.getByRole('button',{name:'Nhật ký admin',exact:true}).click();
 await expect(page.locator('dialog')).toContainText('Sửa người nhận: <b>An mới</b>');await expect(page.locator('dialog')).toContainText('Tên gọi: An → <b>An mới</b>');await expect(page.locator('dialog')).toContainText('qa@example.invalid');await expect(page.locator('dialog b')).toHaveCount(0);
 await page.locator('dialog').getByRole('button',{name:'Đóng',exact:true}).click();
 await page.getByRole('button',{name:'Lời chúc',exact:true}).click();await page.getByRole('button',{name:'Thêm lời chúc',exact:true}).click();
 const composer=page.locator('dialog').last();await expect(composer.getByRole('textbox',{name:'Tên hiển thị',exact:true})).toBeDisabled();await composer.getByRole('textbox',{name:/Bạn muốn nhắn điều gì/}).fill('Chúc mừng từ admin!');await composer.getByRole('radio',{name:'Ký tên',exact:true}).check();await composer.getByRole('textbox',{name:'Tên hiển thị',exact:true}).fill('Admin QA');await composer.getByRole('radio',{name:'Gửi ẩn danh',exact:true}).check();await expect(composer.getByRole('textbox',{name:'Tên hiển thị',exact:true})).toBeDisabled();await composer.getByRole('radio',{name:'Ký tên',exact:true}).check();await expect(composer.getByRole('textbox',{name:'Tên hiển thị',exact:true})).toBeEnabled();await composer.getByRole('combobox',{name:'Màu giấy',exact:true}).selectOption('pink');await composer.getByRole('textbox',{name:'Ngày hiển thị (dd/mm/yy)',exact:true}).fill('17/11/26');await composer.getByRole('textbox',{name:'Giờ hiển thị (hh:mm)',exact:true}).fill('09:30');await composer.getByRole('button',{name:'Ghim lời chúc',exact:true}).click();
 await expect(page.locator('dialog')).toHaveCount(1);await expect(page.locator('dialog')).toContainText('Chúc mừng từ admin!');await expect(page.locator('dialog')).toContainText('Lời chúc được thêm từ admin.');await page.locator('dialog').getByRole('button',{name:'Đóng',exact:true}).click();
 await page.getByRole('combobox',{name:'Loại link'}).selectOption('default');
 await expect(page.locator('tbody')).toContainText('Khách tự khai');await expect(page.locator('tbody')).not.toContainText('lina guest');
 await page.getByRole('combobox',{name:'Loại link'}).selectOption('');await expect(page.locator('tbody')).toContainText('lina guest');
 assert.equal(pending.length,1,'list must render while summary is still pending');
 assert.equal(calls.filter(c=>c.action==='me').length,1);
 const summaryCount=()=>calls.filter(c=>c.action==='summary').length;
 await page.getByRole('textbox',{name:'Tìm tên'}).fill('filtered');
 await expect(page.locator('tbody')).toContainText('filtered');
 assert.equal(summaryCount(),1,'filter must not refetch global statistics');
 const beforeReturn=calls.filter(c=>c.action==='recipients').length;
 await page.getByRole('combobox',{name:'Nhóm',exact:true}).selectOption('junior');
 await expect.poll(()=>calls.filter(c=>c.action==='recipients').length).toBe(beforeReturn+1);
 await page.getByRole('combobox',{name:'Nhóm',exact:true}).selectOption('');
 await expect(page.locator('tbody')).toContainText('filtered');
 assert.equal(calls.filter(c=>c.action==='recipients').length,beforeReturn+1,'recent filter result is reused');
 await release(pending.shift());
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.v5-total')).toHaveText('Tổng mã người nhận: 2');
 summaryMode='fail';
 await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect(page.getByRole('button',{name:'Thử lại thống kê'})).toBeVisible();
 await expect(page.locator('tbody')).toContainText('filtered');
 summaryMode='normal';
 const listsBefore=calls.filter(c=>c.action==='recipients').length;
 await page.getByRole('button',{name:'Thử lại thống kê'}).click();
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.v5-kpi')).toHaveCount(3);
 assert.equal(calls.filter(c=>c.action==='recipients').length,listsBefore,'retry statistics must not reload list');
 listMode='fail';
 await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect(page.locator('.status')).toContainText('List test failure');
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.v5-kpi')).toHaveCount(3);
 listMode='hold';
 await page.getByRole('textbox',{name:'Tìm tên'}).fill('old');await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await expect.poll(()=>pending.length).toBe(1);
 listMode='normal';
 await page.getByRole('textbox',{name:'Tìm tên'}).fill('new');await page.getByRole('button',{name:'Lọc',exact:true}).click();
 await expect(page.locator('tbody')).toContainText('new');
 await release(pending.shift());await expect(page.locator('tbody')).not.toContainText('old');
 // Switching profiles does not repeat me; server still checks auth on each data request.
 summaryMode='hold';
 await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect.poll(()=>pending.length).toBe(1);
 summaryMode='normal';
 await page.getByRole('combobox',{name:'Website',exact:true}).selectOption('huy');
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.v5-total')).toHaveText('Tổng mã người nhận: 3');
 await release(pending.shift());
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.v5-total')).toHaveText('Tổng mã người nhận: 3');
 assert.equal(calls.filter(c=>c.action==='me').length,1);
 // Page size resets page, retains filters and stays independent of global summary.
 listMode='pages';await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect(page.locator('tbody tr')).toHaveCount(25);await expect(page.getByRole('combobox',{name:'Mỗi trang',exact:true})).toHaveValue('25');
 await expect(page.locator('.pager')).toContainText('Hiển thị 1–25 / tổng 268 · Trang 1');
 const beforePaging=summaryCount();
 await page.getByRole('button',{name:'Sau',exact:true}).click();await expect(page.locator('.pager')).toContainText('Trang 2');
 await expect(page.locator('tbody')).toContainText('Page guest 25');
 await expect(page.locator('.pager')).toContainText('Hiển thị 26–50 / tổng 268 · Trang 2');
 for(const size of ['50','100','125','150','25']){
  await page.getByRole('combobox',{name:'Mỗi trang',exact:true}).selectOption(size);
  await expect(page.locator('tbody tr')).toHaveCount(Number(size));await expect(page.locator('.pager')).toContainText('Trang 1');
  await expect(page.locator('.pager')).toContainText(`Hiển thị 1–${size} / tổng 268`);
  assert.equal(calls.filter(c=>c.action==='recipients').at(-1).search,'new');
 }
 assert.equal(summaryCount(),beforePaging,'page and page size must not refetch summary');
 // Logout cancels outstanding work and cannot resurrect the dashboard.
 listMode='hold';await page.locator('[name=search]').fill('logout-pending');await page.getByRole('button',{name:'Lọc',exact:true}).click();await expect.poll(()=>pending.length).toBe(1);
 await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await expect(page.getByRole('button',{name:'Đăng nhập',exact:true})).toBeVisible();
 await release(pending.shift());await expect(page.locator('tbody')).toHaveCount(0);
 listMode='normal';const meBefore=calls.filter(c=>c.action==='me').length;
 await page.getByLabel('Email').fill('qa@example.invalid');await page.getByLabel('Mật khẩu').fill('fixture-only');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
 await expect(page.locator('tbody')).toBeVisible();assert.equal(calls.filter(c=>c.action==='me').length,meBefore,'login response avoids a duplicate me call');
 console.log('PASS admin performance: independent rendering, filters, retry, cancellation, profile/account isolation and login');
}finally{await browser?.close();server.kill();}
