import { webkit, devices, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const browser=await webkit.launch({headless:true});
await mkdir('private/qa-previews',{recursive:true});
try {
 for(const [profile,port] of [['huy',8061],['lina',8062]]) {
  const page=await browser.newPage({...devices['iPhone 13'],reducedMotion:'reduce'});
  page.on('requestfailed',request=>console.error(`WebKit request failed: ${request.method()} ${request.url()} ${request.failure()?.errorText}`));
  page.on('pageerror',error=>console.error(`WebKit page error: ${error.message}`));
  page.on('console',message=>{if(message.type()==='error')console.error(`WebKit console: ${message.text()}`);});
  await page.addInitScript(()=>{
   // Optional font failure must never prevent entering the invitation flow.
   const load=document.fonts.load.bind(document.fonts);
   document.fonts.load=(font,...args)=>font.includes('DeArPix')
    ? Promise.reject(new DOMException('Simulated optional font failure','NetworkError')):load(font,...args);
   window.sharedFiles=[]; window.shareMode='success';
   new MutationObserver(()=>{
    const copy=document.querySelector('body > .invitation-card[aria-hidden="true"]');
    if(!copy)return;
    const bounds=copy.getBoundingClientRect();
    window.exportGeometry={width:bounds.width,height:bounds.height,originalWidth:document.querySelector('.invitation-page .invitation-card')?.offsetWidth,originalHeight:document.querySelector('.invitation-page .invitation-card')?.offsetHeight,icons:[...copy.querySelectorAll('img')].map(img=>{
     const r=img.getBoundingClientRect();
     return {name:img.className,x:r.left-bounds.left,y:r.top-bounds.top,width:r.width,height:r.height};
    })};
   }).observe(document,{childList:true,subtree:true});
   Object.defineProperty(navigator,'canShare',{value:()=>true,configurable:true});
   Object.defineProperty(navigator,'share',{value:({files})=>{
    window.shareActivation=navigator.userActivation?.isActive;
    if(window.shareMode==='cancel') return Promise.reject(new DOMException('cancelled','AbortError'));
    if(window.shareMode==='fail') return Promise.reject(new Error('share failed'));
    window.sharedFiles.push(files[0]); return Promise.resolve();
   },configurable:true});
  });
  await page.route('**/api/invitation-context*',r=>r.fulfill({status:503,json:{}}));
  await page.goto(`http://127.0.0.1:${port}`);
  await page.locator('input[name="viewerName"]').fill(`QA iPhone ${profile}`);await page.locator('select[name="viewerRelation"]').selectOption('ban');await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
  await expect(page.locator('.scene')).toBeVisible({timeout:15000});
  for(let i=0;i<150;i++) {
   if(await page.locator('.invitation-card').count()) break;
   if(await page.locator('.choice-button:visible').count()) await page.locator('.choice-button:visible').first().click();
   else if(await page.locator('.continue-button').count()) await page.locator('.continue-button').click();
   else if(await page.locator('.open-button:enabled').count()) await page.locator('.open-button:enabled').click();
   else await page.waitForTimeout(100);
  }
  await expect(page.locator('.download-invitation')).toHaveText('Tải ảnh thiệp',{timeout:30000});
  await expect(page.locator('.download-invitation')).toBeEnabled();
  const checkpoint=await page.evaluate(()=>JSON.stringify(localStorage));
  await page.locator('.download-invitation').click();
  const result=await page.evaluate(async()=>{
   const file=window.sharedFiles[0];
   const data=await new Promise(resolve=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file);});
   const image=new Image();image.src=data;await image.decode();
   const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
   const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
   const bounds=window.exportGeometry;
   if(image.width!==bounds.originalWidth*2 || image.height!==bounds.originalHeight*2)throw Error(`export frame size changed: ${image.width}x${image.height}, expected ${bounds.originalWidth*2}x${bounds.originalHeight*2}`);
   const sx=image.width/bounds.width;
   const icons=bounds.icons.map(r=>{
    const x=Math.max(0,Math.round(r.x*sx)), y=Math.max(0,Math.round(r.y*sx));
    const w=Math.round(r.width*sx),h=Math.round(r.height*sx);
    const pixels=ctx.getImageData(x,y,w,h).data;let dark=0;
    for(let i=0;i<pixels.length;i+=4) if(pixels[i+3]>200 && Math.max(pixels[i],pixels[i+1],pixels[i+2])<160) dark++;
    return {name:r.name,dark};
   });
   const frame=ctx.getImageData(30,30,1,1).data;
   return {data,name:file.name,icons,frame:[...frame],activation:window.shareActivation};
  });
  assert.equal(result.name,`graduation-${profile}.png`);
  if(result.activation!==undefined) assert.equal(result.activation,true,'share must run in user gesture');
  for(const icon of result.icons) assert.ok(icon.dark>20,`missing exported icon: ${icon.name}`);
  assert.ok(result.frame[3]>240 && Math.min(...result.frame.slice(0,3))<160,'decorative frame must remain in PNG');
  await writeFile(`private/qa-previews/iphone-${profile}.png`,Buffer.from(result.data.split(',')[1],'base64'));
  assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),checkpoint);
  await page.evaluate(()=>{window.shareMode='cancel';});
  await page.locator('.download-invitation').click();
  await expect(page.locator('.download-status')).not.toContainText('thử lại');
  await page.evaluate(()=>{window.shareMode='fail';});
  await page.locator('.download-invitation').click();
  await expect(page.locator('.download-status')).toContainText('thử lại');
  await page.evaluate(()=>{window.shareMode='success';});
  await page.locator('.download-invitation').click();
  assert.equal(await page.evaluate(()=>window.sharedFiles.length),2);
  console.log(`PASS iPhone WebKit ${profile}: prepared file, activated share, ${result.icons.length} icons, cancel/retry, progress unchanged`);
  await page.close();
 }
} finally {await browser.close();}
