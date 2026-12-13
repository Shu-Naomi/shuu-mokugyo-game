const {pressCastOption}=require('./browser-cast-option.cjs');
const roster = require('./fixtures/fish-roster-counts.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {fixture}=require('./aquarium-identity-fixture.cjs'),enter=require('./browser-start-adventure.cjs');
const key='nushi-inugoya-v2',other=key+'-slot2';
module.exports=async function castCancel(url,screen){
 const {width,height,mobile,dpr}=screen,dir=path.join(__dirname,'cast-cancel-evidence');fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,deviceScaleFactor:dpr,locale:'ja-JP',serviceWorkers:'block'}),page=await context.newPage(),errors=[],httpErrors=[],layouts=[];
 page.setDefaultTimeout(15000);
 const legacy={...fixture(),mapRegion:'mountainPond',x:120,y:109,direction:'up',money:1000,hp:100,dogFollowing:false,baits:{},selectedBait:'worm',selectedHook:'medium',ownedRods:['bamboo'],selectedRod:'bamboo',fishingMethod:'bait',soundEnabled:false,playerName:'直美♡',dogNames:{shuu:'こむぎ',riku:'風太',grey:'夜空'},extraFuture:{keep:8}},second={...fixture(),playerName:'別の冒険',money:54321};
 const pick=q=>pressCastOption(page,q,mobile);
 const press=q=>page.locator(q)[mobile?'tap':'click'](),phase=()=>page.evaluate(()=>battle?.phase||null),shot=async name=>{await page.clock.runFor(120);return page.screenshot({path:path.join(dir,`${width}x${height}-${name}.png`),animations:'disabled',timeout:10000});};
 const stock=()=>page.evaluate(()=>JSON.stringify({money:s.money,hp:s.hp,time:s.gameMinutes,baits:s.baits,lures:s.lures,caught:s.caught,petLife:s.petLife,items:s.items,dogs:s.dogAffinity,rod:s.selectedRod,hook:s.selectedHook,region:s.mapRegion,x:s.x,y:s.y}));
 async function idle(){assert.equal(await phase(),null);assert.equal(await page.locator('#fishScene.active').count(),0);assert.equal(await page.locator('.modal.open').count(),0);assert.equal(await page.locator('.controls').evaluate(el=>el.inert),false);}
 async function fit(selectors,name){
  const result=await page.locator(selectors).evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>{const r=n.getBoundingClientRect();return {id:n.id||n.textContent,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,width:r.width,height:r.height,disabled:n.disabled};}));
  assert.ok(result.length);for(const r of result)assert.ok(r.inside&&r.height>=44&&!r.disabled,JSON.stringify(r));layouts.push({name,controls:result});if(name)await shot(name);
 }
 async function reset(extra={}){await page.evaluate(extra=>{const {worm,...tackle}=extra;Object.assign(s,{selectedRod:'bamboo',ownedRods:['bamboo'],selectedBait:'worm',selectedHook:'medium',fishingMethod:'bait',selectedLure:'silverSpoon',lures:{silverSpoon:0},x:120,y:109,direction:'up',...tackle});for(const id of Object.keys(s.baits))s.baits[id]=0;s.baits.worm=worm??1;render();},extra);}
 async function settle(){for(let n=0;n<40&&await phase()==='cast-flight';n++)await page.clock.runFor(40);}
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(new URL(url).origin+'/nushi-tsuri/'))httpErrors.push(r.status()+' '+r.url());});
 try{
  await context.addInitScript(({key,other,legacy,second})=>{if(!localStorage.getItem(key)){localStorage.setItem(key,JSON.stringify(legacy));localStorage.setItem(other,JSON.stringify(second));}localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));},{key,other,legacy,second});
  await page.clock.install({time:new Date('2026-10-26T00:00:00Z')});await page.clock.pauseAt('2026-10-26T00:00:01Z');await page.goto(url,{waitUntil:'load'});await enter(page,mobile,{slot:1,isNew:false});await page.clock.runFor(240);await page.evaluate(()=>{window.castCancelPointers=[];document.addEventListener('pointerdown',e=>castCancelPointers.push({id:e.target.id,type:e.pointerType}));});
  const secondRaw=await page.evaluate(k=>localStorage.getItem(k),other),initial=await stock();assert.equal(await page.locator('#lakeIntro.open').count(),0);
  // The actual field A is blocked before entering; the field menu remains operable.
  await press('#action');await idle();assert.match(await page.locator('#rescueToast').innerText(),/餌がないため、釣りができません/);assert.equal(await stock(),initial);await shot('no-bait-field');await press('#menu');await press('#fieldMenuClose');await idle();
  // A usable reusable lure is the only zero-bait exception; owning one half is insufficient.
  for(const extra of [{worm:0,lures:{silverSpoon:1}},{worm:0,ownedRods:['bamboo','lureRod']}]){await reset(extra);await press('#action');await idle();}
  // Both visible return buttons work without a start-condition check.
  await page.clock.fastForward(2800);await reset();await press('#action');assert.equal(await phase(),'prep');const beforeCancel=await stock();await fit('#cancelCastPreparation,#pull,#wait','preparation');await press('#cancelCastPreparation');await idle();assert.equal(await stock(),beforeCancel);
  await press('#action');await press('#wait');await page.evaluate(()=>{for(const id of Object.keys(s.baits))s.baits[id]=0;render();});const empty=await stock();await press('#beginCast');assert.equal(await phase(),'prep');assert.equal(await page.locator('#tackle.open').count(),1);assert.equal(await stock(),empty);assert.match(await page.locator('#castTackleSummary').innerText(),/餌がない/);assert.equal(await page.locator('#tackle [data-pick-bait="worm"] strong').innerText(),'×0');await fit('#tackle [data-close],#cancelTacklePreparation,#beginCast','no-bait-tackle');await press('#cancelTacklePreparation');await idle();assert.equal(await stock(),empty);
  // The existing B opens equipment. Closing that menu returns to preparation;
  // Escape from preparation, or its dedicated return button, exits to the field.
  await reset();await press('#action');await press('#wait');await press('#tackle [data-close]');assert.equal(await phase(),'prep');await page.keyboard.press('Escape');await idle();
  // Stock disappearing after cast setup blocks release, leaving the existing B cancel available.
  await press('#action');await press('#pull');assert.equal(await phase(),'cast');await page.evaluate(()=>{s.baits.worm=0;});const beforeRelease=await stock();await press('#pull');assert.equal(await phase(),'cast');assert.equal(await stock(),beforeRelease);await fit('#pull,#wait','no-bait-cast');await press('#wait');assert.equal(await phase(),'prep');await press('#cancelCastPreparation');await idle();assert.equal(await stock(),beforeRelease);
  // Spending the final bait keeps the current cast alive and charges exactly once.
  await page.clock.fastForward(2800);await reset();await press('#action');await press('#pull');const minutes=await page.evaluate(()=>s.gameMinutes);await page.evaluate(()=>battle.cast=50);await press('#pull');await settle();assert.equal(await page.evaluate(()=>s.baits.worm),0);assert.ok(['wait','bite'].includes(await phase()));assert.equal(await page.evaluate(()=>s.gameMinutes),minutes+10);const ongoing=await phase();assert.equal(await page.evaluate(()=>beginFishing()),false);assert.equal(await phase(),ongoing);await shot('last-bait-in-progress');await press('#wait');assert.equal(await phase(),'prep');await press('#cancelCastPreparation');await idle();await press('#action');await idle();
  // Invalid ownership and IDs cannot make the return path throw or silently grant gear.
  for(const extra of [{ownedRods:[]},{selectedRod:'removed-rod'},{selectedHook:'removed-hook'},{selectedBait:'removed-bait'},{fishingMethod:'lure',selectedRod:'bamboo'}]){
   console.log('CAST_CANCEL_STAGE '+width+' invalid-equipment '+JSON.stringify(extra));
   await reset();await press('#action');await page.evaluate(extra=>{Object.assign(s,extra);render();},extra);const before=await stock();await press('#pull');assert.equal(await phase(),'prep');await press('#wait');await press('#cancelTacklePreparation');await idle();assert.equal(await stock(),before);
  }
  // Empty bait can switch to the existing lure UI and complete a reusable-lure cast.
  console.log('CAST_CANCEL_STAGE '+width+' zero-bait-lure');
  await page.clock.fastForward(2800);await reset({worm:0,ownedRods:['bamboo','lureRod'],lures:{silverSpoon:1}});await press('#action');assert.equal(await phase(),'prep');await press('#wait');await press('#tackle [data-cast-tackle="method"]');await pick('#tackle [data-pick-lure="silverSpoon"]');await press('#beginCast');assert.equal(await phase(),'cast');await page.evaluate(()=>battle.cast=50);await press('#pull');await settle();assert.ok(['lure','interest'].includes(await phase()));assert.equal(await page.evaluate(()=>s.lures.silverSpoon),1);assert.equal(await page.evaluate(()=>totalBaitCount()),0);await shot('zero-bait-lure');await press('#wait');assert.equal(await phase(),'prep');await press('#cancelCastPreparation');await idle();
  // Save and real Continue preserve this old adventure and leave the other slot byte for byte.
  const pointers=await page.evaluate(()=>castCancelPointers);await page.evaluate(()=>save());await page.reload({waitUntil:'load'});await enter(page,mobile,{slot:1,isNew:false});await page.clock.runFor(240);await idle();assert.equal(await page.evaluate(()=>s.playerName),'直美♡');assert.equal(await page.evaluate(()=>s.extraFuture.keep),8);assert.deepEqual(await page.evaluate(()=>s.dogNames),legacy.dogNames);assert.equal(await page.evaluate(()=>s.fishingMethod),'lure');assert.equal(await page.evaluate(()=>s.petLife.version),6);assert.equal(await page.evaluate(()=>fish.length),roster.total);assert.equal(await page.evaluate(k=>localStorage.getItem(k),other),secondRaw);await press('#action');assert.equal(await phase(),'prep');await fit('#cancelCastPreparation,#pull,#wait','saved-lure-preparation');await press('#cancelCastPreparation');await idle();
  if(mobile)assert.ok(pointers.some(p=>p.id==='cancelCastPreparation'&&p.type==='touch'));assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
  const result={screen,entryGuard:true,safeCancellation:true,emptyBeforeRelease:true,lastBaitCommittedOnce:true,lure:true,invalidEquipment:true,legacySave:true,slotIsolation:true,layouts,pointers,errors,httpErrors};fs.writeFileSync(path.join(dir,`${width}x${height}-result.json`),JSON.stringify(result,null,2));console.log('CAST_CANCEL_PASS '+JSON.stringify({...result,layouts:undefined,pointers:undefined}));
 }catch(error){await shot('failure').catch(()=>{});fs.writeFileSync(path.join(dir,`${width}x${height}-failure.json`),JSON.stringify({error:error.stack,errors,httpErrors},null,2));throw error;}
 finally{await context.close();await browser.close();}
};
