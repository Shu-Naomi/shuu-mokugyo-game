const roster = require('./fixtures/fish-roster-counts.cjs');
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs'),{cases,findRoute}=require('./water-routes-v220.cjs');
module.exports=async function waterAndFish(url,mobile=false){
 const browser=await chromium.launch({headless:true}),errors=[],failed=[],routes=[];
 const viewport=mobile?{width:844,height:390}:{width:1280,height:720};
 async function create(state,castClock=false){
  const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',serviceWorkers:'block'});
  await context.addInitScript(({key,state})=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},{key:saveKey,state});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/v220|fish-art|coast-voyage|mountain-region/.test(r.url()))failed.push(r.status()+' '+r.url());});
  if(castClock){
   await page.clock.install({time:new Date('2026-10-09T06:00:00Z')});
   await page.clock.pauseAt('2026-10-09T06:00:01Z');
  }
  await page.goto(url,{waitUntil:'load'});await require('./browser-release.cjs').assertRelease(page);
  await require('./browser-start-adventure.cjs')(page,mobile);
  if(await page.locator('#lakeIntroSkip').isVisible()){
   await page.locator('#lakeIntroSkip')[mobile?'tap':'click']();
   await require('./browser-start-adventure.cjs').chooseSolo(page,mobile);
  }
  await page.addLocatorHandler(page.locator('#fieldMenu.show #fieldMenuClose'),close=>close[mobile?'tap':'click']());
  const legacyRaw=await page.evaluate(key=>localStorage.getItem(key),saveKey);
  return {context,page,legacyRaw,press:q=>page.locator(q)[mobile?'tap':'click']()};
 }
 const state=extra=>({...seed(),hp:100,maxHp:100,gameMinutes:420,soundEnabled:false,ownedRods:['bamboo','clearStream','shoreReed'],selectedRod:'clearStream',
  ownedVehicles:['canoe'],equipment:{vehicle:'canoe'},baits:{worm:20,river:20,shrimp:20},selectedBait:'worm',selectedHook:'small',...extra});
 const screenshot=async(page,screen)=>console.log('V220_SCREENSHOT '+JSON.stringify({mobile,screen,base64:(await page.screenshot({type:'jpeg',quality:76})).toString('base64')}));
 async function walkToWater(page,press,type,region,frozenClock=false){
  if(region==='village'){
   const predicate=`(x,y,d)=>{const old=[s.x,s.y,s.direction];s.x=x;s.y=y;s.direction=d;const ok=fishingWaterNearPlayer()?.zone===${JSON.stringify(type)}&&!ShuOffshore.atPier(s)&&!ShuRural.atVillageGate(x,y)&&!ShuMountain.atVillageGate(x,y)&&!activeLandingDock()&&!nearbyTournamentNpc()&&!nearbyRival()&&!nearbyForagePoint()&&!isNearPracticePond()&&!nearbyWorldLandmark()&&!isAtSamShopEntrance()&&!isOnRiverBridgeSpan(x,y);[s.x,s.y,s.direction]=old;return ok;}`;
   return require('./browser-walk-village-route.cjs')(page,mobile,predicate,{frozenClock,label:'current village '+type+' fishing approach'});
  }

  const route=await page.evaluate(({fn,type})=>(0,eval)('('+fn+')')(window,type),{fn:findRoute.toString(),type});
  for(const direction of route.path){
   // The real companion bark/dig/collection sequence owns movement until finished.
   await page.waitForFunction(()=>!forageDiscoveryInProgress&&!rescueInProgress&&!playerHomeState.transitioning);
   const old=await page.evaluate(()=>({x:s.x,y:s.y}));
   if(mobile)await press('[data-move="'+direction+'"]');else await page.keyboard.press({up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight'}[direction]);
   const next=await page.evaluate(()=>({x:s.x,y:s.y,direction:s.direction,discovery:forageDiscoveryInProgress,modal:document.querySelector('.modal.open')?.id}));
   assert.ok(next.x!==old.x||next.y!==old.y,region+'/'+type+' blocked input '+direction+' '+JSON.stringify({old,next}));
  }
  await page.waitForFunction(()=>!forageDiscoveryInProgress&&!rescueInProgress&&!playerHomeState.transitioning);
  assert.deepEqual(await page.evaluate(()=>({x:s.x,y:s.y,direction:s.direction})),{x:route.x,y:route.y,direction:route.direction});
  return route;
 }
 try{
  for(const sample of cases){
   const {context,page,press}=await create(state({mapRegion:sample.region,x:sample.start[0],y:sample.start[1],boatActive:Boolean(sample.boat)}));
   try{
    const route=await walkToWater(page,press,sample.type,sample.region);
    const before=await page.evaluate(()=>JSON.stringify({baits:s.baits,money:s.money,hp:s.hp,clock:s.gameMinutes}));
    await press('#action');const prefix=sample.region==='village'?sample.type:sample.region==='coast'?'coast-'+sample.type:'mountain-'+sample.type;
    assert.deepEqual(await page.evaluate(()=>[battle?.spot,battle?.phase]),[prefix+'-shallow','prep']);
    assert.equal(await page.evaluate(()=>JSON.stringify({baits:s.baits,money:s.money,hp:s.hp,clock:s.gameMinutes})),before);
    routes.push({region:sample.region,type:sample.type,boat:Boolean(sample.boat),x:route.x,y:route.y,direction:route.direction,steps:route.path.length});
   }finally{await context.close();}
  }
  console.log('V220_WATER_ROUTES_PASS '+JSON.stringify({mobile,routes}));
  {
  const {context,page,press}=await create(state({mapRegion:'coast',boatActive:true,x:120,y:53,direction:'right'}));
  try{
   assert.equal(await page.evaluate(()=>nearbyFishingSpot()),null);assert.match(await page.locator('#hint').innerText(),/岸や桟橋/);await press('#action');assert.equal(await page.evaluate(()=>battle),null);
   // The same saved boat can turn toward clear water and fish normally.
   await page.evaluate(()=>{s.direction='left';render();});await press('#action');assert.equal(await page.evaluate(()=>battle.waterZone),'sea');await page.evaluate(()=>endBattle());
  }finally{await context.close();}
  }
  {
  const {context,page,press,legacyRaw}=await create(state({mapRegion:'village',boatActive:false}),true);
  try{
   for(const [id,region,x,y,direction,bait,hook,spot]of [
    ['wakasagi','village',125,58,'up','river','small','lake-mid'],
    ['dojo','stream',164,96,'right','worm','small','mountain-marsh-mid'],
    ['isaki','coast',95,84,'up','shrimp','medium','coast-reef-mid']]){
    // Non-village region fixtures are unchanged; village casts walk from the real current position.
    await page.evaluate(({region,x,y,direction,bait,hook})=>{close();Object.assign(s,{mapRegion:region,...(region==='village'?{}:{x,y,direction}),boatActive:region==='coast',selectedBait:bait,selectedHook:hook,fightMode:'nushi',fishingMethod:'bait'});render();},{region,x,y,direction,bait,hook});
    await walkToWater(page,press,{wakasagi:'lake',dojo:'marsh',isaki:'reef'}[id],region,region==='village');
    const entry=await page.evaluate(()=>({region:s.mapRegion,x:s.x,y:s.y,direction:s.direction,spot:nearbyFishingSpot()?.id,forage:nearbyForagePoint()?.point?.id,modal:document.querySelector('.modal.open')?.id,home:playerHomeIsActive(),discovery:forageDiscoveryInProgress,button:document.querySelector('#action').disabled}));
    await press('#action');const opened=await page.evaluate(()=>({phase:battle?.phase,modal:document.querySelector('.modal.open')?.id,hint:document.querySelector('#hint').textContent}));
    assert.equal(opened.phase,'prep',id+' entry '+JSON.stringify({entry,opened}));
    await press('#wait');await page.locator('#tackle.open').waitFor({state:'visible'});await press('#beginCast');
    const before=await page.evaluate(id=>({caught:s.caught[id]||0,fillet:s.cookingIngredients.fishFillet,bait:s.baits[s.selectedBait]}),id);
    await page.evaluate(({id,spot})=>{const random=Math.random;let roll=-1;
     for(let n=0;n<1000;n++){Math.random=()=>n/1000;if(pick(50,spot)?.id===id){roll=n/1000;break;}}
     if(roll<0)throw Error('No catch odds for '+id);Math.random=()=>roll;
     window.v220OriginalRandom=random;clearInterval(timer);timer=0;battle.cast=50;
    },{id,spot});
    // The game gives 1.5 seconds from the displayed bite. Keep the cast,
    // cue and physical press on the same clock even on a busy runner.
    if(region!=='village')await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+5000)));
    await press('#pull');assert.equal(await page.evaluate(()=>battle.f.id),id);
    await page.evaluate(()=>{Math.random=window.v220OriginalRandom;delete window.v220OriginalRandom;});
    for(let i=0;i<30&&await page.evaluate(()=>battle?.phase==='cast-flight');i++)await page.clock.runFor(120);
    assert.equal(await page.evaluate(()=>battle?.phase),'wait');
    await page.evaluate(()=>{battle.biteAt=Date.now()+180;battle.nibbleAt=Date.now();battleTick();});
    await page.clock.runFor(240);
    assert.equal(await page.evaluate(()=>battle?.phase),'bite');
    await press('#pull');
    assert.equal(await page.evaluate(()=>battle.phase),'fight');
    await page.evaluate(()=>{clearInterval(timer);timer=0;finishHookReveal();renderBattleFish();});
    await page.clock.resume();
    assert.equal(await page.evaluate(()=>s.baits[s.selectedBait]),before.bait-1,'a real cast uses one bait');
    await page.waitForFunction(id=>{
     renderBattleFish();const scene=document.querySelector('#fishScene'),fishEl=document.querySelector('#battleFish'),c=fishEl?.querySelector('canvas');
     if(scene.classList.contains('surface-casting')||scene.classList.contains('surface-diving')||!c||c.dataset.artSpecies!==id)return false;
     const style=getComputedStyle(fishEl),rect=c.getBoundingClientRect();
     if(Number(style.opacity)<.95||style.visibility!=='visible'||style.display==='none'||rect.width<20||rect.height<8||rect.left<0||rect.top<0||rect.right>innerWidth+1||rect.bottom>innerHeight+1)return false;
     const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>100)n++;return n>5000;
    },id);
    if(!mobile||id==='dojo')await screenshot(page,'fish-'+id);
    await page.evaluate(()=>{caught();caught();hideCatchCard();save();});
    assert.deepEqual(await page.evaluate(id=>({caught:s.caught[id],fillet:s.cookingIngredients.fishFillet}),id),{caught:before.caught+1,fillet:before.fillet+1});
    assert.equal(await page.evaluate(id=>s.fishCatchRecords[id].last.spotId,id),spot);
   }
   await page.reload({waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);assert.deepEqual(await page.evaluate(()=>['wakasagi','dojo','isaki'].map(id=>s.caught[id])),[1,1,1]);
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),legacyRaw,'fish catches leave legacy save unchanged');const modern=await page.evaluate(()=>ShuVillageProductionSession.read(1));assert.equal(modern.ok,true);assert.ok(modern.raw);
   assert.equal(await page.evaluate(()=>fish.length),roster.total);
   assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
   console.log('V220_WATER_FISH_PASS '+JSON.stringify({mobile,routes,newFish:3,totalFish:await page.evaluate(()=>fish.length),saved:true,shoreBlocks:true,errors,failed}));
  }finally{await context.close();}
  }
 }finally{await browser.close();}
};
