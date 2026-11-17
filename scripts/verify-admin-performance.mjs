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
 const calls=[],pending=[];let summaryMode='hold',listMode='normal',loggedIn=true;
 const membership={email:'qa@example.invalid',memberships:[{profile_id:'lina',role:'owner'},{profile_id:'huy',role:'owner'}],trackingEnabled:true};
 const counts=profile=>({total:profile==='lina'?2:3,sent:0,unsent:profile==='lina'?2:3,opened:0,invitation:0,completed:0,yes:0,maybe:0,no:0,anonymous:{visits:0}});
 const row=(profile,name)=>({id:'11111111-1111-4111-8111-111111111111',profile_id:profile,code:'qa',name,dialogue_type:'friend',active:true,version:1,sent_at:null});
 const release=async item=>{try{await item.route.fulfill(item.error?{status:503,json:{error:'Test failure'}}:{json:item.json});}catch{/* Aborted requests must never update UI. */}};
 await page.route('**/api/admin?**',async route=>{
  const url=new URL(route.request().url()),action=url.searchParams.get('action'),profile=url.searchParams.get('profile'),search=url.searchParams.get('search')||'';
  calls.push({action,profile,search});
  if(action==='me')return route.fulfill(loggedIn?{json:membership}:{status:401,json:{error:'Sign in'}});
  if(action==='login'){loggedIn=true;return route.fulfill({json:{ok:true,...membership}});}
  if(action==='logout'){loggedIn=false;return route.fulfill({json:{ok:true}});}
  if(action==='summary'){
   const item={route,json:counts(profile),error:summaryMode==='fail'};
   if(summaryMode==='hold'){pending.push(item);return;}
   return release(item);
  }
  if(action==='recipients'){
   if(listMode==='fail')return route.fulfill({status:503,json:{error:'List test failure'}});
   const json={rows:[row(profile,search||`${profile} guest`)],count:1,page:0,role:'owner'};
   if(listMode==='hold'){pending.push({route,json});return;}
   return route.fulfill({json});
  }
  return route.fulfill({json:{ok:true}});
 });
 await page.goto('http://127.0.0.1:8065/admin');
 await expect(page.locator('tbody')).toContainText('lina guest');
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
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.stat').first().locator('strong')).toHaveText('2');
 summaryMode='fail';
 await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect(page.getByRole('button',{name:'Thử lại thống kê'})).toBeVisible();
 await expect(page.locator('tbody')).toContainText('filtered');
 summaryMode='normal';
 const listsBefore=calls.filter(c=>c.action==='recipients').length;
 await page.getByRole('button',{name:'Thử lại thống kê'}).click();
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.stat')).toHaveCount(10);
 assert.equal(calls.filter(c=>c.action==='recipients').length,listsBefore,'retry statistics must not reload list');
 listMode='fail';
 await page.getByRole('button',{name:'Tải lại',exact:true}).click();
 await expect(page.locator('.status')).toContainText('List test failure');
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.stat')).toHaveCount(10);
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
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.stat').first().locator('strong')).toHaveText('3');
 await release(pending.shift());
 await expect(page.getByRole('region',{name:'Tổng quan'}).locator('.stat').first().locator('strong')).toHaveText('3');
 assert.equal(calls.filter(c=>c.action==='me').length,1);
 // Logout cancels outstanding work and cannot resurrect the dashboard.
 listMode='hold';await page.locator('[name=search]').fill('logout-pending');await page.getByRole('button',{name:'Lọc',exact:true}).click();await expect.poll(()=>pending.length).toBe(1);
 await page.getByRole('button',{name:'Đăng xuất',exact:true}).click();await expect(page.getByRole('button',{name:'Đăng nhập',exact:true})).toBeVisible();
 await release(pending.shift());await expect(page.locator('tbody')).toHaveCount(0);
 listMode='normal';const meBefore=calls.filter(c=>c.action==='me').length;
 await page.getByLabel('Email').fill('qa@example.invalid');await page.getByLabel('Mật khẩu').fill('fixture-only');await page.getByRole('button',{name:'Đăng nhập',exact:true}).click();
 await expect(page.locator('tbody')).toBeVisible();assert.equal(calls.filter(c=>c.action==='me').length,meBefore,'login response avoids a duplicate me call');
 console.log('PASS admin performance: independent rendering, filters, retry, cancellation, profile/account isolation and login');
}finally{await browser?.close();server.kill();}
