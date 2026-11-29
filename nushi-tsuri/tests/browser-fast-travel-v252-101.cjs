'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { seed, saveKey } = require('./game-harness.cjs');
const { server } = require('./browser-reference-village-evidence.cjs');
const startAdventure = require('./browser-start-adventure.cjs');

const position = page => page.evaluate(() => ({ region:s.mapRegion, x:s.x, y:s.y, ashore:!s.boatActive, walkable:isWalkableWorld(s.x,s.y) }));
const tap = (page, selector) => page.locator(selector).tap();
const destination = id => '[data-travel-to="' + id + '"]';
const villagePoint = (px, py) => ({x:px / 1672 * 240, y:py / 941 * 135});

async function openRoute(page) {
  await page.waitForFunction(() => !playerWalking && !forageDiscoveryInProgress && !rescueInProgress);
  if (!await page.locator('#fieldMenu.show').count()) await tap(page, '#menu');
  const fieldMenu = page.locator('#fieldMenu.show');
  await fieldMenu.waitFor();
  assert.ok(await fieldMenu.evaluate(node => node.scrollHeight <= node.clientHeight + 1),
    'all field-menu rows fit the landscape screen');
  await tap(page, '[data-field-menu-target="fastTravel"]');
  await page.locator('#fastTravel.open').waitFor();
  assert.ok(await page.locator('#fastTravelGo').isDisabled());
  const {width,height} = page.viewportSize();
  for (const selector of ['#fastTravelBack','#fastTravelGo']) {
    const box = await page.locator(selector).boundingBox();
    assert.ok(box && box.x >= 0 && box.y >= 0 && box.x+box.width <= width && box.y+box.height <= height,
      selector+' is reachable in the landscape viewport');
  }
}

async function travel(page, to, region) {
  await openRoute(page);
  await tap(page, destination(to));
  assert.equal(await page.locator(destination(to)).getAttribute('aria-pressed'), 'true');
  assert.ok(await page.locator('#fastTravelGo').isEnabled());
  await tap(page, '#fastTravelGo');
  await page.locator('#fastTravel.open').waitFor({state:'hidden'});
  const arrival = await position(page);
  assert.equal(arrival.region, region);
  assert.ok(arrival.walkable && arrival.ashore);
  return arrival;
}

async function run(browser, url, scenario, extra = {}) {
  const context = await browser.newContext({viewport:{width:667,height:375}, isMobile:true, hasTouch:true, deviceScaleFactor:2, locale:'ja-JP', serviceWorkers:'block'});
  try {
    // Existing pre-travel slot at the painted road directly south of the north gate.
    const fixture = {...seed(), villageLayoutVersion:'reference-11016-v1', mapRegion:'village', ...villagePoint(743,60),
      direction:'up', caught:{}, soundEnabled:false, hp:100, ...extra};
    await context.addInitScript(({state,key}) => {
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(state));
      localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));
    }, {state:fixture,key:saveKey});
    const errors = [];
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    page.on('response', response => {
      if (response.status() >= 400 && new URL(response.url()).origin === new URL(url).origin)
        errors.push(response.status() + ' ' + new URL(response.url()).pathname);
    });
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
    async function resume() {
      await startAdventure(page,true);
      if (await page.locator('#lakeIntroSkip').isVisible()) await tap(page,'#lakeIntroSkip');
    }
    await resume();
    await scenario(page,fixture,resume);
    assert.deepEqual(errors,[]);
  } finally { await context.close(); }
}

async function unlockStream(page,fixture,resume) {
  const start = await position(page);
  assert.equal(start.region, 'village');
  assert.equal(start.x, fixture.x);
  assert.equal(start.y, fixture.y);
  await openRoute(page);
  assert.equal(await page.locator(destination('stream')).count(),0,'unvisited stream is locked');
  await tap(page,'#fastTravelBack');
  if (await page.locator('#fieldMenu.show').count()) await tap(page,'#fieldMenuClose');
  await tap(page,'[data-move="up"]');
  const gate = await position(page);
  assert.ok(gate.y < start.y && gate.region === 'village');
  await tap(page,'#action');
  await page.waitForFunction(() => s.mapRegion === 'stream');
  assert.ok((await position(page)).walkable);
  const home = await travel(page,'village','village');
  await tap(page,'[data-move="right"]');
  assert.ok((await position(page)).x > home.x,'can walk away from the village arrival');
  const stream = await travel(page,'stream','stream');
  await tap(page,'[data-move="up"]');
  const afterWalk = await position(page);
  assert.ok(afterWalk.y < stream.y && afterWalk.region === 'stream','can walk away from the stream arrival');
  await page.reload({waitUntil:'domcontentloaded',timeout:90000});
  await resume();
  assert.equal((await position(page)).region,'stream');
  await openRoute(page);
  assert.equal(await page.locator(destination('stream')).count(),1,'stream unlock persisted through reload');
  assert.equal(await page.locator(destination('cave')).count(),0,'unvisited cave stays locked');
  await tap(page,'#fastTravelBack');
  console.log('FAST_TRAVEL_TOUCH_PASS', JSON.stringify({viewport:[667,375],gate,home,stream,afterWalk}));
}

const visitedRegions = ['stream','mountainPond','mountainMarsh','cave','wetland','ruralCanals','coast','offshore'];
async function visitEveryLanding(page) {
  const directions = {stream:'up',mountainPond:'up',mountainMarsh:'up',cave:'up',wetland:'down',ruralCanals:'up',
    offshore:'up',harbor:'up',village:'right'};
  const before = await page.evaluate(() => s.money);
  const landings = [];
  for (const [id,direction] of Object.entries(directions)) {
    const region = id === 'harbor' ? 'village' : id;
    const at = await travel(page,id,region);
    await tap(page,'[data-move="'+direction+'"]');
    const step = await position(page);
    assert.ok(step.region === region && step.walkable && (step.x !== at.x || step.y !== at.y),
      'one real touch step away from '+id+' '+JSON.stringify({at,step}));
    landings.push(id);
  }
  assert.equal(await page.evaluate(() => s.money),before-800,'outward ferry fare once, return included');
  console.log('FAST_TRAVEL_ALL_LANDINGS_PASS', landings.join(', '));
}

(async () => {
  const host = server();
  await new Promise((resolve,reject) => {host.once('error',reject);host.listen(0,'127.0.0.1',resolve);});
  try {
    const browser = await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
    const url = process.env.FAST_TRAVEL_BASE_URL || 'http://127.0.0.1:' + host.address().port + '/nushi-tsuri/';
    try {
      await run(browser,url,unlockStream);
      const visited = Object.fromEntries(visitedRegions.map(id => [id,true]));
      await run(browser,url,visitEveryLanding,{lakeStory:{visited}});
    }
    finally { await browser.close(); }
  } finally { await new Promise(resolve => host.close(resolve)); }
})().catch(error => {console.error(error);process.exitCode=1;});
