import { chromium, expect } from '@playwright/test';
import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';

const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chromium', headless: true });
await mkdir('private/qa-previews', { recursive: true });
try {
  for (const [profile, port] of [['huy',8061],['lina',8062]]) {
    for (const viewport of [{width:1440,height:900},{width:390,height:844}]) {
      const page = await browser.newPage({ viewport, reducedMotion:'reduce', acceptDownloads:true });
      const recipientName=viewport.width===1440?'Trung Kiên & <b>Test</b>':'QA Download';
      await page.route('**/api/invitation-context*', route => viewport.width===1440
        ? route.fulfill({json:{profileId:profile,recipientKey:'qa-recipient',dialogueType:'friend',
          tokens:{name:recipientName,self:'tui',address:'bạn',recipientSelf:'tui',recipientAddress:'bạn'}}})
        : route.fulfill({status:503,json:{}}));
      await page.goto(`http://127.0.0.1:${port}${viewport.width===1440?'/?to=qa-recipient':''}`);
      if(viewport.width!==1440){await page.locator('input[name="viewerName"]').fill('QA Download');await page.locator('select[name="viewerRelation"]').selectOption('ban');await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();}
      for(let guard=0;guard<100;guard++) {
        if(await page.locator('.invitation-card').count()) break;
        if(await page.locator('.choice-button:visible').count()) await page.locator('.choice-button:visible').first().click();
        else if(await page.locator('.continue-button').count()) await page.locator('.continue-button').click();
        else if(await page.locator('.open-button:enabled').count()) await page.locator('.open-button:enabled').click();
        else await page.waitForTimeout(100);
      }
      await expect(page.locator('.invitation-card')).toBeVisible();
      await expect(page.locator('.eyebrow')).toHaveText(`Thân mời ${recipientName} đến chung vui`);
      await expect(page.locator('.closing-note')).toHaveText(`Rất mong được gặp ${recipientName} trong dịp đặc biệt này!`);
      assert.equal(await page.locator('.eyebrow b').count(),0,'name must be literal text, not injected HTML');
      if(profile==='huy') await expect(page.locator('.invitation-intro')).toHaveText(`Bạn ghé buổi nào thuận tiện cũng được, Huy đều có mặt để đón ${recipientName}.`);
      await expect(page.locator('.card-actions button')).toHaveCount(2);
      await expect(page.locator('.card-actions button').first()).toHaveText('Tiếp tục');
      await page.evaluate(()=>document.fonts.ready);
      // Visibility is possible before the renderer's first fit/ResizeObserver turn.
      // Capture the baseline only after the actual viewport fit has settled.
      await expect.poll(()=>page.locator('.invitation-card').evaluate(card=>{
        const page=card.closest('.invitation-page'),bounds=card.getBoundingClientRect(),frame=page.getBoundingClientRect();
        const reference=parseFloat(getComputedStyle(card).getPropertyValue('--invitation-reference-height'))||0;
        const scale=Math.min(1,(page.clientWidth-24)/card.offsetWidth,(page.clientHeight-24)/Math.max(card.offsetHeight,reference));
        return card.style.transform.includes('scale(') && Math.abs(new DOMMatrix(getComputedStyle(card).transform).a-scale)<.00001
          && Math.abs(bounds.width-card.offsetWidth*scale)<.1
          && bounds.left>=frame.left+11 && bounds.right<=frame.right-11;
      })).toBe(true);
      const original = await page.locator('.invitation-card').boundingBox();
      const originalSize = await page.locator('.invitation-card').evaluate(card=>({width:card.offsetWidth,height:card.offsetHeight}));
      const phoneAlignment=await page.locator('.contact-line').first().evaluate(line=>{
        const icon=line.querySelector('.detail-icon').getBoundingClientRect(),bounds=line.getBoundingClientRect();
        const scale=bounds.width/line.offsetWidth;
        return Math.abs(icon.top+icon.height/2-(bounds.top+parseFloat(getComputedStyle(line).lineHeight)*scale/2));
      });
      assert.ok(phoneAlignment<1,'phone icon must center on the first text line, not the entire contact block');
      const contactSpacing=await page.locator('.contact-line').first().evaluate(line=>{
        const previous=line.previousElementSibling;
        if(!previous?.matches('.location-line'))return true;
        const bounds=line.getBoundingClientRect(),scale=bounds.width/line.offsetWidth;
        const gap=(bounds.top-previous.getBoundingClientRect().bottom)/scale;
        return gap>=Math.max(0,36-parseFloat(getComputedStyle(line).lineHeight))+6-1;
      });
      assert.ok(contactSpacing,'multiline address retains the same breathing room before contacts as the icon rows');
      if(viewport.width<=650)assert.ok(originalSize.height>=900,'both mobile cards retain the shared minimum height');
      if(viewport.width<=650) {
        const headingGap=await page.locator('.invitation-card').evaluate(card=>{
          const title=card.querySelector('h1'),name=card.querySelector('.graduate-name');
          return name.offsetTop-title.offsetTop-title.offsetHeight;
        });
        assert.ok(headingGap>=0&&headingGap<=12,'title and graduate name remain a compact group');
      }
      const storage = await page.evaluate(()=>JSON.stringify(localStorage));
      const download = page.waitForEvent('download');
      await page.getByRole('button',{name:'Tải ảnh thiệp',exact:true}).click();
      const file = await download;
      assert.equal(file.suggestedFilename(),`graduation-${profile}.png`);
      const output = `private/qa-previews/download-${profile}-${viewport.width}.png`;
      await file.saveAs(output);
      const png = await readFile(output);
      const pixels = await page.evaluate(async(data)=>{
        const img=new Image(); img.src=data; await img.decode();
        const canvas=document.createElement('canvas'); canvas.width=img.width; canvas.height=img.height;
        const ctx=canvas.getContext('2d'); ctx.drawImage(img,0,0);
        const sample=(x,y)=>[...ctx.getImageData(x,y,1,1).data];
        return {center:sample(img.width/2,img.height/2),edge:sample(30,30),paper:sample(100,100)};
      },`data:image/png;base64,${png.toString('base64')}`);
      assert.equal(pixels.center[3],255,'image must not be blank/transparent');
      assert.notDeepEqual(pixels.edge,pixels.paper,'decorative frame must be present');
      assert.equal(png.subarray(1,4).toString(),'PNG');
      assert.equal(png.readUInt32BE(16),originalSize.width*2,'export must retain the original frame width');
      assert.equal(png.readUInt32BE(20),originalSize.height*2,'removing controls must not shorten the frame');
      assert.ok(png.readUInt32BE(16)>=1000,'export uses unscaled width at 2x');
      assert.ok(png.length>20000,'nonempty image with embedded artwork');
      await expect(page.locator('.download-invitation')).toBeEnabled();
      assert.deepEqual(await page.locator('.invitation-card').boundingBox(),original);
      assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),storage);
      // Observe the actual renderer input: no actions and no scene/toolbar.
      await page.evaluate(()=>{
        const original=window.htmlToImage.toBlob;
        window.htmlToImage.toBlob=async(node,options)=>{
          window.exportCheck={actions:node.querySelectorAll('button,.card-actions').length,
            cards:node.matches('.invitation-card'), ratio:options.pixelRatio, name:node.querySelector('.eyebrow').textContent,
            fits:[...node.children].every(child=>child.getBoundingClientRect().bottom<=node.getBoundingClientRect().bottom-parseFloat(getComputedStyle(node).borderBottomWidth))};
          throw Error('simulated export failure');
        };
        window.restoreExport=()=>{window.htmlToImage.toBlob=original;};
      });
      await page.locator('.download-invitation').click();
      await expect(page.locator('.download-status')).toContainText('thử lại');
      assert.deepEqual(await page.evaluate(()=>window.exportCheck),{actions:0,cards:true,ratio:2,name:`Thân mời ${recipientName} đến chung vui`,fits:true});
      await expect(page.locator('.download-invitation')).toBeEnabled();
      await page.evaluate(()=>window.restoreExport());
      assert.equal(await page.locator('body > .invitation-card').count(),0,'clone cleaned after failure');
      await page.locator('.card-actions button').first().click();
      await page.locator('.toolbar-button').first().waitFor();
      await page.locator('.toolbar-button').nth(1).click();
      await expect(page.locator('.card-actions button').first()).toHaveText('Đóng thiệp');
      await expect(page.locator('.eyebrow')).toHaveText(`Thân mời ${recipientName} đến chung vui`);
      const quickStorage=await page.evaluate(()=>JSON.stringify(localStorage));
      const quickDownload=page.waitForEvent('download');
      await page.locator('.download-invitation').click();
      assert.equal((await quickDownload).suggestedFilename(),`graduation-${profile}.png`);
      await page.locator('.card-actions button').first().click();
      await expect(page.locator('.invitation-card')).toHaveCount(0);
      assert.equal(await page.evaluate(()=>JSON.stringify(localStorage)),quickStorage);
      console.log(`PASS ${profile} ${viewport.width}: PNG, controls excluded, progress preserved, error/retry`);
      await page.close();
    }
  }
} finally { await browser.close(); }
