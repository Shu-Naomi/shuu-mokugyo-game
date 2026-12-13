// Play the evening rumor and the same night's catch from one disposable old-format save.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {chromium} = require('playwright');
const {server} = require('./browser-reference-village-evidence.cjs');
const {seed, saveKey} = require('./game-harness.cjs');
const {layout} = require('../village-save-migration.js');
const {findRoute} = require('./water-routes-v220.cjs');
const walkVillage = require('./browser-walk-village-route.cjs');
const enter = require('./browser-start-adventure.cjs');
const {assertRelease, matchesSourceHtml} = require('./browser-release.cjs');
const {painted, reel} = require('./browser-freshwater-and-harbor.cjs');

const spot = 'mountain-marsh-shallow';
const subjects = ['koi', 'nishikigoi', 'hoshikagami', 'kuromejina', 'mejina'];
const evidence = process.env.HOSHI_EVIDENCE_DIR;

async function play(browser, url) {
  const context = await browser.newContext({viewport:{width:844,height:390},deviceScaleFactor:1.875,
    isMobile:true,hasTouch:true,locale:'ja-JP',serviceWorkers:'block',reducedMotion:'reduce'});
  // The four pre-existing catches let us compare their live guide art at the same scale.
  // Hoshikagami starts undiscovered and must be caught in this session.
  const state = {...seed(),villageLayoutVersion:layout,mapRegion:'village',x:41,y:37,direction:'up',
    gameMinutes:18*60,hp:100,maxHp:100,soundEnabled:false,caught:{koi:1,nishikigoi:1,kuromejina:1,mejina:1},
    ownedRods:['bamboo','starGazer'],selectedRod:'starGazer',selectedBait:'paste',selectedHook:'large',
    baits:{paste:10},fightMode:'gauge'};
  await context.addInitScript(({key,state})=>{
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(state));
    localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));
  },{key:saveKey,state});
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', e=>errors.push(e.message));
  page.on('response', response=>{
    if (response.url().startsWith(url) && response.status() >= 400) {
      errors.push(response.status() + ' ' + response.url());
    }
  });
  const tap = selector=>page.locator(selector).tap();
  const snap = async name=>{ if(evidence) await page.screenshot({path:path.join(evidence,name+'.png'),scale:'css'}); };
  async function resume() {
    await enter(page,true,{slot:1,isNew:false});
    if (await page.locator('#lakeIntroSkip').isVisible()) await tap('#lakeIntroSkip');
    await assertRelease(page);
  }
  try {
    await page.clock.install({time:new Date('2026-11-29T08:00:00Z')});
    await page.clock.pauseAt('2026-11-29T08:00:01Z');
    const response = await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
    assert.ok(response.ok() && matchesSourceHtml(await response.text()), 'serve the release under test');
    await resume();
    const availability = await page.evaluate(spot=>{
      const eligible = (id,period)=>fishingCandidates(18,fishingSpotById(id,false),period,'paste','large')
        .some(option=>option.fish.id==='hoshikagami' && option.weight>0);
      return [eligible(spot,'evening'),eligible('mountain-highPond-shallow','night'),
        eligible(spot,'night'),s.caught.hoshikagami || 0];
    },spot);
    assert.deepEqual(availability,[false,false,true,0],'time and bank eligibility before hearing the rumor');
    await walkVillage(page,true,"(x,y,d)=>nearbyWorldLandmark(x,y,d)?.id==='mandy'",{frozenClock:true});
    await tap('#action');
    assert.match(await page.locator('#mandyLine').innerText(),/葦の沼で星がひとつ泳いでたよ/);
    await snap('rumor');
    await tap('#mandyClose');
    await walkVillage(page,true,"(x,y,d)=>nearbyWorldLandmark(x,y,d)?.id==='farmhouse'",{frozenClock:true});
    await tap('#action');await tap('#locationTimedRest');
    await page.locator('#timedRestTime').fill('20:00');await tap('#timedRestStart');
    await page.clock.runFor(1800);
    assert.equal(await page.evaluate(()=>s.gameMinutes),20*60);
    await walkVillage(page,true,'(x,y)=>ShuMountain.atVillageGate(x,y)',{frozenClock:true,label:'walk to the mountain gate'});
    await tap('#action');
    assert.equal(await page.evaluate(()=>s.mapRegion),'stream');
    const bank = await page.evaluate(source=>(0,eval)('('+source+')')(window,'marsh'),findRoute.toString());
    for (const d of bank.path) {await tap('[data-move="'+d+'"]');await page.clock.runFor(50);}
    assert.equal(await page.evaluate(()=>nearbyFishingSpot()?.id),spot);
    await snap('bank');
    await tap('#action');await tap('#wait');await tap('#beginCast');
    let inRange = false;
    for(let i=0;i<120;i++) {
      inRange = await page.evaluate(()=>depthForCast(battle.waterZone,battle.cast,battle.minimumDepth)==='shallow');
      if(inRange) break;
      await page.clock.runFor(120);
    }
    assert.ok(inRange,'a shallow cast is available');
    // Fix only randomness/timing. Positive weight and normal selection, controls,
    // equipment, fish behavior, landing, catch records and saves remain game-owned.
    await page.evaluate(spot=>{
      clearInterval(timer);timer=0;
      const period=gameClockAt(sceneGameMinutes()).period;
      if(period!=='night') throw Error('The fishing-clock period is '+period);
      const choices=fishingCandidates(battle.cast,fishingSpotById(spot),period,battle.bait,battle.hook);
      const i=choices.findIndex(item=>item.fish.id==='hoshikagami'&&item.weight>0);
      if(i<0) throw Error('Hoshikagami is unavailable');
      const total=choices.reduce((n,x)=>n+x.weight,0);
      const roll=(choices.slice(0,i).reduce((n,x)=>n+x.weight,0)+choices[i].weight/2)/total;
      Math.random=()=>roll;
      if(pick(battle.cast,spot)?.id!=='hoshikagami') throw Error('Selection failed');
    },spot);
    await tap('#pull');await page.evaluate(()=>battleTick());
    for(let i=0;i<60 && await page.evaluate(()=>battle.phase)==='cast-flight';i++) await page.clock.runFor(40);
    assert.deepEqual(await page.evaluate(()=>[battle.f.id,battle.spot]),['hoshikagami',spot]);
    await page.evaluate(()=>{
      let rng=301;Math.random=()=>((rng=Math.imul(rng,1664525)+1013904223>>>0)/4294967296);
      battle.biteAt=Date.now();battle.biteShownAt=null;syncBitePhase();
    });
    await tap('#pull');await page.clock.runFor(240);
    await painted(page,'#battleFish canvas','hoshikagami');
    const seconds=await reel(page,context,'gauge');
    await page.clock.runFor(1600);await painted(page,'#catchFish canvas','hoshikagami');
    assert.match(await page.locator('#catchTitle').innerText(),/星鏡/);await snap('catch');
    await tap('#catchClose');
    assert.equal(await page.evaluate(()=>battle?.phase),'prep');
    await tap('#cancelCastPreparation');
    assert.equal(await page.evaluate(()=>battle),null);
    await tap('#menu');await tap('[data-field-menu-target="record"]');
    const cards=[];
    const frames=[];
    for(const id of subjects) {
      await tap('[data-fishdex-id="'+id+'"]');await painted(page,'#fishdexArt canvas',id);
      await page.waitForFunction(()=>document.querySelector('#fishdexArt canvas')?.dataset.artPaintKey);
      const card=page.locator('.fishdex-art-card');
      await card.scrollIntoViewIfNeeded();
      const {width,height}=await card.boundingBox();cards.push([width,height]);
      const frame=await page.locator('#fishdexArt canvas').boundingBox();
      frames.push([frame.width,frame.height]);
      if(evidence) await card.screenshot({path:path.join(evidence,id+'-card.png'),scale:'device'});
      if(id==='hoshikagami') await snap('guide');
    }
    assert.ok(cards.every(([width,height])=>width===cards[0][0] && height===cards[0][1]),'same-size guide cards');
    assert.ok(frames.every(([width,height])=>width===frames[0][0] && height===frames[0][1]),'same-scale species art');
    await page.reload({waitUntil:'domcontentloaded'});await resume();
    const saved=await page.evaluate(()=>[s.caught.hoshikagami,s.fishCatchRecords.hoshikagami.last.spotId,
      s.catchMemories.hoshikagami.first.fightMode,s.baits.paste,s.mapRegion]);
    assert.deepEqual(saved,[1,spot,'gauge',9,'stream']);
    assert.deepEqual(errors,[]);
    console.log('HOSHIKAGAMI_PASS',JSON.stringify({nightBankSteps:bank.path.length,seconds:Number(seconds.toFixed(2)),cardSize:cards[0],frameSize:frames[0],saved}));
  } catch(e) { await snap('failure').catch(()=>{});throw e; }
  finally { await context.close(); }
}
async function main() {
  const host=process.env.HOSHI_BASE_URL?null:server();let browser;
  if(evidence) fs.mkdirSync(evidence,{recursive:true});
  try {
    if(host) await new Promise((resolve,reject)=>host.once('error',reject).listen(0,'127.0.0.1',resolve));
    const url=process.env.HOSHI_BASE_URL || 'http://127.0.0.1:'+host.address().port+'/nushi-tsuri/';
    browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE});
    await play(browser,url);
  } finally {if(browser) await browser.close();if(host) await new Promise(resolve=>host.close(resolve));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
