import { chromium, expect } from '@playwright/test';
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';

const server=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:'8064'},stdio:'ignore'});
let browser;
try {
 for(let i=0;i<50;i++){try{if((await fetch('http://127.0.0.1:8064')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 for(const role of ['owner','editor','viewer']) {
  const page=await browser.newPage();
  const sent={huy:false,lina:false};let writes=0;const filters=[];
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{}}}));
  await page.route('**/api/admin?**',async route=>{
   const url=new URL(route.request().url()),action=url.searchParams.get('action'),profile=url.searchParams.get('profile');
   let json={};
   if(action==='me')json={email:'qa@example.invalid',memberships:[{profile_id:'huy',role},{profile_id:'lina',role}],trackingEnabled:false};
   if(action==='summary')json={active:1,activeSent:sent[profile]?1:0,sentRsvp:{base:sent[profile]?1:0,yes:0,maybe:0,no:0},anonymous:{visits:0,invitation:0,completed:0,yes:0,maybe:0,no:0,openedRsvp:{base:0,yes:0,maybe:0,no:0}},total:1,sent:sent[profile]?1:0,unsent:sent[profile]?0:1,opened:0,invitation:0,completed:0,yes:0,maybe:0,no:0};
   if(action==='recipients') {
    const filter=url.searchParams.get('sent');filters.push(filter);
    const row={id:'11111111-1111-4111-8111-111111111111',profile_id:profile,code:'qa',name:'QA',dialogue_type:'friend',active:true,version:writes+1,sent_at:sent[profile]?'2026-11-16T09:00:00Z':null};
    const rows=filter==='true'&&!sent[profile]||filter==='false'&&sent[profile]?[]:[row];json={combined:true,rows,count:rows.length,page:0,role};
   }
   if(action==='sent'){assert.notEqual(role,'viewer');writes++;sent[profile]=route.request().postDataJSON().sent;json={ok:true};}
   if(action==='summary')json={...json,sinceRelease:{...json},statisticsStartedAt:'2026-11-16T16:52:00Z'};
   await route.fulfill({json});
  });
  await page.goto('http://127.0.0.1:8064/admin');
  await expect(page.getByRole('button',{name:'Copy link',exact:true})).toBeVisible();
  await page.getByRole('button',{name:'Copy link',exact:true}).click();assert.equal(writes,0,'copy must not mark sent');
  if(role==='viewer')await expect(page.getByRole('button',{name:'Đánh dấu đã gửi',exact:true})).toHaveCount(0);
  else {
   await page.getByRole('button',{name:'Đánh dấu đã gửi',exact:true}).click();
   await expect(page.getByRole('button',{name:'Đã gửi ✓',exact:true})).toHaveAttribute('aria-pressed','true');
   assert.equal(writes,1);
   const stat=page.locator('.v5-sent-count');
   await expect(stat.locator('strong')).toHaveText('1');
   await expect(page.locator('.v5-rsvp').first()).toContainText('Trong 1 mã đã gửi');
   await expect(page.locator('.v5-legend').first().locator('li').last().locator('strong')).toHaveText('1');
   await page.getByRole('combobox',{name:'Gửi thiệp',exact:true}).selectOption('false');
   await page.getByRole('button',{name:'Lọc',exact:true}).click();
   await expect(page.locator('tbody')).toContainText('Không có người nhận');assert.ok(filters.includes('false'));
   await page.getByRole('combobox',{name:'Gửi thiệp',exact:true}).selectOption('true');
   await page.getByRole('button',{name:'Lọc',exact:true}).click();
   await page.getByRole('button',{name:'Đã gửi ✓',exact:true}).click();
   await expect(page.locator('tbody')).toContainText('Không có người nhận');assert.equal(sent.huy,false);
   await expect(page.locator('.v5-rsvp').first()).toContainText('Trong 0 mã đã gửi');
   await page.getByRole('combobox',{name:'Gửi thiệp',exact:true}).selectOption('');
   await page.getByRole('button',{name:'Lọc',exact:true}).click();
   await page.getByRole('combobox',{name:'Website',exact:true}).selectOption('lina');
   await expect(page.getByRole('button',{name:'Đánh dấu đã gửi',exact:true})).toBeVisible();
  }
  console.log(`PASS sent UI ${role}: copy independent, toggle, counters, filter, profile isolation`);
  await page.close();
 }
} finally {if(browser)await browser.close();server.kill();}
