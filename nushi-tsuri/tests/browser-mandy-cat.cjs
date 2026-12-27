const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');
const { server } = require('./browser-reference-village-evidence.cjs');
const { seed, saveKey } = require('./game-harness.cjs');
const { layout } = require('../village-save-migration.js');
const { anchor } = require('../village-reference.js');
const startAdventure = require('./browser-start-adventure.cjs');
const walkVillage = require('./browser-walk-village-route.cjs');
const { matchesSourceHtml } = require('./browser-release.cjs');

async function play(url, browser, { start, label, viewport }, evidence) {
  const context = await browser.newContext({
    viewport, deviceScaleFactor: 1.875, hasTouch: true, isMobile: true,
    locale: 'ja-JP', serviceWorkers: 'block'
  });
  try {
    // Stock, catch history and village position in the format saved before Mandy.
    const state = { ...seed(), villageLayoutVersion: layout, mapRegion: 'village',
      ...start, direction: 'up', gameMinutes: 600, soundEnabled: false,
      caught: { madai: 2, funa: 1 }, cookingIngredients: { fishFillet: 3, madaiFillet: 1 },
      fishCatchRecords: { madai: { last: { rodId: 'youngBamboo', baitId: 'worm', hundredths: 4200, gameMinutes: 549 } } }
    };
    await context.addInitScript(({ key, raw }) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, raw);
      localStorage.setItem('nushi-inugoya-options-v1', JSON.stringify({ textSpeed: 'instant' }));
    }, { key: saveKey, raw: JSON.stringify(state) });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(20000);
    // A slow veranda capture can span the five-second idle menu delay, even
    // between Playwright's hit test and its tap. Use the visible close button
    // so both visits still require an unobstructed touch on the real A button.
    await page.addLocatorHandler(page.locator('#fieldMenu.show #fieldMenuClose'), close => close.tap());
    const screenshot = async name => {
      if (evidence) await page.screenshot({ path: path.join(evidence, label + '-' + name + '.png'), scale: 'css' });
    };
    const read = () => page.evaluate(() => ({
      gifts: s.mandyCat?.gifts || 0, fillets: s.cookingIngredients.madaiFillet,
      otherFillets: s.cookingIngredients.fishFillet, breamCaught: s.caught.madai,
      money: s.money, x: s.x, y: s.y
    }));
    async function resume() {
      await startAdventure(page, true, { slot: 1, isNew: false });
      if (await page.locator('#lakeIntroSkip').isVisible()) await page.locator('#lakeIntroSkip').tap();
      await page.waitForFunction(() => document.querySelector('#worldPixels').style.backgroundImage === 'none');
    }
    async function assertFits() {
      const fit = await page.locator('#mandyTalk').evaluate(panel => {
        const line = panel.querySelector('#mandyLine');
        const visible = [...panel.querySelectorAll('button')].filter(b => !b.hidden);
        return { textFits: line.scrollHeight <= line.clientHeight + 1,
          controlsFit: visible.every(b => {
            const r = b.getBoundingClientRect();
            const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
            return r.x >= 0 && r.y >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 &&
              r.height >= 44 && r.width >= 44 && (b === hit || b.contains(hit));
          }) };
      });
      assert.ok(fit.controlsFit && fit.textFits, 'phone controls and line are readable ' + JSON.stringify(fit));
    }
    const response = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
    assert.ok(response.ok() && matchesSourceHtml(await response.text()), 'served release must match this checkout');
    await resume();
    await page.waitForFunction(() => performance.getEntriesByType('resource').some(r =>
      new URL(r.name).pathname.endsWith('/mandy-cat.png') && r.responseEnd > 0));
    await screenshot('approach');
    const catRoute = await walkVillage(page, true, "(x,y,d) => nearbyWorldLandmark(x,y,d)?.id==='mandy'");
    assert.ok(catRoute.steps > 0);
    const sprite = await page.locator('#mandyCatSprite').evaluate(node => {
      const r = node.getBoundingClientRect(), css = getComputedStyle(node);
      return { visible: !node.hidden && r.width >= 20 && r.height >= 20 &&
        r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight,
        picture: css.backgroundImage };
    });
    assert.ok(sprite.visible && sprite.picture.includes('mandy-cat.png'), 'cat visible on the veranda');
    await screenshot('veranda');
    await page.locator('#action').tap();
    const line = page.locator('#mandyLine');
    await line.waitFor({ state: 'visible' });
    assert.match(await line.innerText(), /マダイを釣った/);
    await assertFits();
    await screenshot('mandy');
    const before = await read();
    assert.equal(before.fillets, 1);
    await page.locator('#mandyGift').tap();
    await assertFits();
    await page.locator('#mandyCancel').tap();
    assert.deepEqual(await read(), before);
    await page.locator('#mandyGift').tap();
    await page.locator('#mandyConfirm').tap();
    assert.match(await line.innerText(), /いい切り身/);
    assert.ok(await page.locator('#mandyGift').isDisabled());
    const after = { ...before, gifts: 1, fillets: 0 };
    assert.deepEqual(await read(), after);
    await page.locator('#mandyClose').tap();
    await page.reload({ waitUntil: 'domcontentloaded' });
    await resume();
    assert.deepEqual(await read(), after);
    await page.keyboard.press('z');
    await line.waitFor({ state: 'visible' });
    assert.match(await line.innerText(), /このあいだのマダイ/);
    await page.keyboard.press('Escape');
    await line.waitFor({ state: 'hidden' });
    const innRoute = await walkVillage(page, true, "(x,y,d) => nearbyWorldLandmark(x,y,d)?.id==='farmhouse'");
    await page.locator('#action').tap();
    await page.locator('#locationInterior.open').waitFor();
    assert.equal(await page.evaluate(() => activeLocationId), 'farmhouse');
    await page.locator('#locationInterior [data-close]').tap();
    assert.deepEqual(errors, []);
    console.log('MANDY_PASS', JSON.stringify({ label, viewport, verandaSteps: catRoute.steps, innSteps: innRoute.steps, after }));
  } finally {
    await context.close();
  }
}

async function run() {
  const host = process.env.MANDY_BASE_URL ? null : server();
  let url = process.env.MANDY_BASE_URL, browser;
  const evidence = process.env.MANDY_EVIDENCE_DIR;
  if (evidence) fs.mkdirSync(evidence, { recursive: true });
  try {
    if (host) {
      await new Promise((resolve, reject) => host.once('error', reject).listen(0, '127.0.0.1', resolve));
      url = 'http://127.0.0.1:' + host.address().port + '/nushi-tsuri/';
    }
    browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE });
    const home = anchor(70, 515);
    for (const screen of [
      { start: { x: 41, y: 37 }, label: 'integer-save', viewport: { width: 844, height: 390 } },
      { start: { x: home.x + 32, y: home.y - 36 }, label: 'home-grid', viewport: { width: 820, height: 366 } }
    ]) await play(url, browser, screen, evidence);
  } finally {
    if (browser) await browser.close();
    if (host) await new Promise(resolve => host.close(resolve));
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
