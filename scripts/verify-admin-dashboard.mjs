import {chromium,expect} from '@playwright/test';
import {spawn} from 'node:child_process';
import {mkdir} from 'node:fs/promises';
import assert from 'node:assert/strict';

const server=spawn(process.execPath,['scripts/dev.mjs'],{env:{...process.env,PORT:'8074'},stdio:'ignore'});
let browser;
const fixture=()=>({total:2000,active:1900,activeSent:900,sent:1000,unsent:1000,opened:800,invitation:700,completed:600,yes:1500,maybe:0,no:0,
 sentRsvp:{base:1000,yes:1,maybe:299,no:0},anonymous:{visits:100,invitation:80,completed:50,yes:99,maybe:0,no:0,openedRsvp:{base:80,yes:40,maybe:20,no:10}}});
try{
 for(let i=0;i<80;i++){try{if((await fetch('http://127.0.0.1:8074')).ok)break;}catch{}await new Promise(r=>setTimeout(r,100));}
 browser=await chromium.launch({channel:process.platform==='win32'?'msedge':'chromium',headless:true});
 const page=await browser.newPage();let data=fixture();
 await page.route('**/api/admin?**',route=>{
  const action=new URL(route.request().url()).searchParams.get('action');
  if(action==='me')return route.fulfill({json:{email:'qa@example.invalid',memberships:[{profile_id:'huy',role:'viewer'},{profile_id:'lina',role:'viewer'}],trackingEnabled:true}});
  if(action==='summary')return route.fulfill({json:{...data,statisticsStartedAt:'2026-11-16T16:52:00Z',sinceRelease:{...data}}});
  if(action==='recipients')return route.fulfill({json:{combined:true,rows:[],count:0,page:0,role:'viewer'}});
  return route.fulfill({json:{}});
 });
 await page.goto('http://127.0.0.1:8074/admin');
 await expect(page.locator('.v5-kpi')).toHaveCount(6);
 await expect(page.locator('.v5-summary').first()).toContainText('23:52');
 await expect(page.locator('.v5-summary').first()).toContainText('16/11/2026');
 await expect(page.locator('.v5-donut')).toHaveCount(1);
 await expect(page.locator('.v5-answer').first().locator('strong')).toHaveText('300/1.000');
 await expect(page.locator('.v5-donut-center strong')).toHaveText('47,4%');
 await expect(page.locator('.v5-sent-count strong')).toHaveText('900');
 await expect(page.locator('.v5-answer').first().locator('small')).toHaveText('Đã trả lời · 30,0%');
 await expect(page.locator('.v5-legend').first().locator('li').first()).toHaveText('Sẽ đến0,1%1');
 await expect(page.locator('.v5-answer').last().locator('strong')).toHaveText('70/80');
 await expect(page.locator('.v5-answer').last().locator('small')).toHaveText('Đã trả lời · 87,5%');
 assert.equal(await page.locator('.v5-bar').first().locator('span').count(),3,'zero segment creates no fake width');
 assert.equal(await page.locator('.v5-bar .v5-yes').first().evaluate(el=>el.style.width),'0.1%');
 const snapshot=await page.locator('#admin-app').ariaSnapshot();
 assert.ok(snapshot.includes('Sẽ đến')&&snapshot.includes('0,1%')&&snapshot.includes('Tổng mã người nhận: 2.000'));
 assert.equal(await page.locator('.v5-summary [tabindex]').count(),0,'static charts add no tab stops');
 await page.keyboard.press('Tab');assert.ok(await page.evaluate(()=>document.activeElement?.tagName!=='BODY'));
 await mkdir('private/v5-qa',{recursive:true});
 for(const width of [1440,900,768,600,390,320]){
  await page.setViewportSize({width,height:1000});
  for(const region of await page.locator('.v5-summary').all()){
   const bounds=await region.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);
   assert.ok(await region.evaluate(el=>el.scrollWidth<=el.clientWidth+1),`summary overflow at ${width}`);
  }
  if([1440,768,390].includes(width))await page.screenshot({path:`private/v5-qa/dashboard-${width}.png`,fullPage:true});
 }
 await page.setViewportSize({width:1440,height:1000});
 await page.getByRole('combobox',{name:'Website',exact:true}).selectOption('lina');
 await expect(page.locator('.v5-kpi')).toHaveCount(6);
 await page.screenshot({path:'private/v5-qa/dashboard-lina-1440.png',fullPage:true});
 // CSS zoom tests reflow at 200% independently of OS/browser chrome shortcut support.
 await page.setViewportSize({width:1280,height:900});await page.evaluate(()=>document.documentElement.style.zoom='2');
 for(const region of await page.locator('.v5-summary').all())assert.ok(await region.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
 await page.evaluate(()=>document.documentElement.style.zoom='');
 const reload=async()=>{await page.getByRole('button',{name:'Tải lại',exact:true}).click();};
 data=fixture();delete data.sentRsvp;await reload();
 await expect(page.getByRole('region',{name:'Tổng quan'})).toContainText('chưa đúng định dạng V5');
 await expect(page.getByRole('table')).toBeVisible();await expect(page.locator('.v5-donut')).toHaveCount(0);
 data=fixture();data.sentRsvp.yes=1001;await page.getByRole('button',{name:'Thử lại thống kê'}).click();
 await expect(page.getByRole('region',{name:'Tổng quan'})).toContainText('không nhất quán');
 data=fixture();for(const key of Object.keys(data))if(typeof data[key]==='number')data[key]=0;
 data.sentRsvp={base:0,yes:0,maybe:0,no:0};data.anonymous={visits:0,invitation:0,completed:0,yes:0,maybe:0,no:0,openedRsvp:{base:0,yes:0,maybe:0,no:0}};
 await page.getByRole('button',{name:'Thử lại thống kê'}).click();
 await expect(page.locator('.v5-kpi')).toHaveCount(6);await expect(page.locator('.v5-bar,.v5-donut')).toHaveCount(0);
 assert.ok(!/NaN|Infinity/.test(await page.locator('#admin-app').innerText()));
 console.log('PASS V5 dashboard: scoped counts, tiny/zero segments, accessible text, keyboard, 320–1440px, CSS zoom 200%, missing/invalid schema retry and empty state');
}finally{await browser?.close();server.kill();}
