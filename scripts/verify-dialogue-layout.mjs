import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { readProfileData } from '../server/profile.js';
import {defaultVisitorContext,prepareFlow} from '../src/dialogue/personalization.js';
const browser = await chromium.launch({channel:process.platform === 'win32' ? 'msedge' : 'chromium',headless:true});
const base = process.env.UI_BASE_URL || 'http://127.0.0.1:8000';
async function beginDefault(page){
 await page.locator('.default-visitor-screen').waitFor();
 await page.locator('input[name="viewerName"]').fill('QA Layout');
 await page.locator('select[name="viewerRelation"]').selectOption('ban');
 await page.getByRole('button',{name:'Bắt đầu hội thoại',exact:true}).click();
}
try {
  for (const [width,height] of [[1440,900],[1366,768],[768,1024],[600,800],[650,800],[844,390],[390,844],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    if (process.env.UI_PROFILE) await page.route('**/src/data/*.json', route => route.fulfill({json:readProfileData(new URL(route.request().url()).pathname.split('/').pop(), process.env.UI_PROFILE)}));
    await page.goto(base);
    await beginDefault(page);
    await page.locator('.character-panel .portrait').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const data = await page.evaluate(() => {
      const box = selector => document.querySelector(selector).getBoundingClientRect().toJSON();
      return {identity:box('.character-panel'),portrait:box('.portrait-slot'),content:box('.dialogue-content'),panel:box('.dialogue-panel'),overflow:document.documentElement.scrollWidth > innerWidth};
    });
    assert.equal(data.overflow,false);
    assert.ok(data.panel.x >= 0 && data.panel.right <= width);
    if (width >= 600) {
      assert.ok(data.identity.x >= data.content.right - 1);
      assert.ok(Math.abs(data.identity.height - data.content.height) <= 2, 'Character backing matches text height');
      assert.ok(Math.abs(data.portrait.width - data.portrait.height) <= 2, 'Portrait stays square');
    }
    else assert.ok(data.identity.bottom <= data.content.y + 1);
    assert.equal(await page.locator('.continue-button').count(),0);
    assert.equal(await page.locator('.choice-button').count(),2);
    await page.locator('.dialogue-text').click();
    assert.equal(await page.locator('.choice-button').count(),2);
    if(process.env.SAVE_UI_SCREENSHOTS === '1') {
      await fs.mkdir('outputs/dialogue-redesign',{recursive:true});
      await page.screenshot({path:`outputs/dialogue-redesign/${width}.png`,fullPage:true});
    }
    await page.locator('.choice-button').first().click();
    await page.locator('.continue-button').waitFor();
    assert.equal(await page.locator('.continue-button').getAttribute('aria-label'),'Tiếp tục');
    await page.waitForTimeout(200);
    await page.locator('.dialogue-text').click();
    assert.equal(await page.locator('.choice-button').count(),2);
    console.log(`PASS ${width}x${height}: portrait position, no overflow, choice guard, text advance`);
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(base);
  await beginDefault(page);
  await page.locator('.choice-button').first().click();
  await page.locator('.dialogue-text').click();
  const profile=await (await page.request.get(new URL('/src/data/profile.json',base).toString())).json();
  const context=defaultVisitorContext(profile.id,{name:'QA Layout',relation:'ban'}),flow=prepareFlow(readProfileData('dialogues/friend.vi.json',profile.id),context);
  assert.equal(await page.locator('.dialogue-text').textContent(),flow.nodes.find(n=>n.id==='greet_friendly').text);
  assert.equal(await page.locator('.continue-button').count(),1);
  console.log('PASS typewriter completes without advancing');
} finally { await browser.close(); }
