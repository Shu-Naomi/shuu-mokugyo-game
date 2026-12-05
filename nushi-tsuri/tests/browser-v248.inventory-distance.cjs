const roster = require('./fixtures/fish-roster-counts.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs'),{revealProduct,pressProduct}=require('./compact-ui-helpers.cjs');
module.exports=async function inventoryDistance(url,mobile=false,options={}){
 const viewport=options.viewport||(mobile?{width:844,height:390}:{width:1280,height:720}),dir=path.join(__dirname,'browser-evidence-v248');fs.mkdirSync(dir,{recursive:true});
 const browser=options.browser||await chromium.launch({headless:true}),context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:options.dpr||1,locale:'ja-JP',serviceWorkers:'block',ignoreHTTPSErrors:true});
 const initial={...seed(),money:100000,hp:37,soundEnabled:false,gameMinutes:600,x:123,y:92,ownedRods:['bamboo','starGazer','tideMaster','lureRod'],selectedRod:'tideMaster',rodCopies:{starGazer:3},ownedHands:['gloves'],ownedVehicles:['tarai'],items:{tomato:2},lures:{silverSpoon:1,starMinnow:3},baits:{river:30,liveMinnow:30}};
 await context.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));},{key:saveKey,state:initial});
 const page=await context.newPage(),cdp=mobile?await context.newCDPSession(page):null,errors=[],failed=[],layouts=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)failed.push(r.status()+' '+new URL(r.url()).pathname);});
 const press=q=>page.locator(q)[mobile?'tap':'click'](),act=q=>pressProduct(page,q,mobile),value=expression=>page.evaluate(expression),shot=name=>page.screenshot({path:path.join(dir,(mobile?'touch':'pc')+'-'+viewport.width+'x'+viewport.height+'-'+name+'.png')});
 async function useBagGear(group,selector){
  const target=page.locator('#inventory '+selector);
  if(!await target.getAttribute('data-journal-direct'))return act('#inventory '+selector);
  const tab=page.locator('#inventory [data-compact-group="'+group+'"]');
  if(await tab.getAttribute('aria-pressed')!=='true')await tab[mobile?'tap':'click']();
  const panel=page.locator('#inventory [data-compact-group-panel="'+group+'"]');
  const previous=panel.locator('[data-compact-page="previous"]'),next=panel.locator('[data-compact-page="next"]');
  while(!await target.isVisible() && await previous.isEnabled())await previous[mobile?'tap':'click']();
  while(!await target.isVisible() && await next.isEnabled())await next[mobile?'tap':'click']();
  assert.equal(await target.isVisible(),true,selector+' accessible from its own group');
  await target[mobile?'tap':'click']();
 }
 const snapshot=()=>page.evaluate(()=>JSON.parse(JSON.stringify({money:s.money,hp:s.hp,time:s.gameMinutes,items:s.items,baits:s.baits,lures:s.lures,copies:s.rodCopies,levels:s.rodLevels,caught:s.caught,method:s.fishingMethod,mode:s.fightMode,rod:s.selectedRod,hook:s.selectedHook,equipment:s.equipment})));
 async function start(){await require('./browser-start-adventure.cjs')(page,mobile);await page.clock.runFor(240);if(await page.locator('#lakeIntroSkip').isVisible()){await press('#lakeIntroSkip');await page.clock.runFor(240);}await require('./browser-release.cjs').assertRelease(page);}
 async function layout(name){const result=await page.locator('#inventory').evaluate(root=>{
  const r=root.getBoundingClientRect(),visible=[...root.querySelectorAll('.compact-catalog')].find(n=>n.getClientRects().length),rows=visible?[...visible.querySelectorAll('[data-compact-select]')].filter(n=>n.getClientRects().length):[];
  const buttons=[...root.querySelectorAll('button')].filter(n=>n.getClientRects().length&&getComputedStyle(n).display!=='contents');
  return {inside:r.top>=0&&r.bottom<=innerHeight+1,scroll:root.scrollHeight-root.clientHeight,bodyScroll:visible?visible.scrollHeight-visible.clientHeight:0,rows:rows.length,
   buttons:buttons.every(n=>{const b=n.getBoundingClientRect();return b.width>=44&&b.height>=44&&b.left>=r.left&&b.right<=r.right+1&&b.top>=r.top&&b.bottom<=r.bottom+1;}),
   unblocked:buttons.filter(n=>!n.disabled).every(n=>{
    const b=n.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
    return [[x,y],[b.left+2,y],[b.right-2,y],[x,b.top+2],[x,b.bottom-2]].every(([xx,yy])=>n.contains(document.elementFromPoint(xx,yy)));
   })};
 });assert.ok(result.inside&&result.buttons&&result.unblocked&&result.scroll<=1&&result.bodyScroll<=1,name+' '+JSON.stringify(result));layouts.push({name,...result});await shot(name);}
 let held=false;
 async function hold(wish){if(held===wish)return;held=wish;const b=await page.locator('#pull').boundingBox();if(!b)throw Error('pull button missing');const x=b.x+b.width/2,y=b.y+b.height/2;if(cdp)await cdp.send('Input.dispatchTouchEvent',{type:wish?'touchStart':'touchEnd',touchPoints:wish?[{x,y,id:1}]:[]});else{if(wish)await page.mouse.move(x,y);await page.mouse[wish?'down':'up']();}}
 try{
  await page.clock.install({time:new Date('2026-10-20T00:00:00Z')});await page.clock.pauseAt('2026-10-20T00:00:01Z');await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await start();
  await press('#menu');assert.equal(await page.locator('[data-field-menu-target="tackle"]').count(),0);await press('[data-field-menu-target="items"]');assert.equal(await page.locator('#inventoryCategories button').count(),7);const before=await snapshot();
  for(const id of ['food','ingredients','dogTreats','dogToys','parts','collection','offerings']){await press('[data-inventory-category="'+id+'"]');await layout('bag-'+id);assert.deepEqual(await snapshot(),before);}assert.equal(await page.locator('#inventoryCategory-parts [data-stored-lure="starMinnow"] strong').textContent(),'×3');
  await press('[data-inventory-category="food"]');
  const food='#inventory [data-use-item="tomato"]';
  const journal=await page.locator('#inventory.journal-bag').count();
  if(journal){
   const tomato=page.locator(food);
   assert.equal(await tomato.getAttribute('data-journal-direct'),'食べる');
   assert.equal(await tomato.isVisible(),true,'stocked food appears on the first page');
   const detail=tomato.locator('..').locator('.compact-selection-description');
   assert.match(await detail.innerText(),/体力＋15/);
   assert.deepEqual(await snapshot(),before);
   await shot('food-details');await press(food);
  }else{
   const tomato=await revealProduct(page,food,mobile),product=tomato.locator('xpath=ancestor::article[contains(@class,"compact-product")][1]');
   await product.locator('[data-compact-info]')[mobile?'tap':'click']();assert.deepEqual(await snapshot(),before);
   await shot('food-details');await press('[data-compact-sheet-close]');await act(food);
  }
  assert.equal(await value('s.items.tomato'),1);assert.equal(await value('s.hp'),52);await layout('food-after-use');
  await press('[data-inventory-tab="tackle"]');const browsing=await snapshot();for(const id of ['bait','hook','rod','method','fight','copies']){await press('[data-compact-group="'+id+'"]');await layout('tackle-'+id);assert.deepEqual(await snapshot(),browsing);}
  if(journal){
   await press('[data-compact-group="rod"]');
   const rod=page.locator('#inventory [data-pick-rod="starGazer"]');
   await rod.locator('..').locator('[data-compact-select]')[mobile?'tap':'click']();
   const compare=rod.locator('..').locator('.journal-compare');
   assert.equal(await compare.isVisible(),true);assert.match(await compare.innerText(),/パワー.*→.*強度.*操作性/);
   assert.deepEqual(await snapshot(),browsing);await shot('rod-comparison');
   await press('[data-compact-group="copies"]');
  }
  await act('#inventory [data-rod-duplicate="upgrade"]');assert.equal(await value('s.rodCopies.starGazer'),2);assert.equal(await value('s.rodLevels.starGazer'),1);assert.equal(await value('s.money'),browsing.money);
  await press('[data-compact-group="method"]');assert.match(await page.locator('[data-compact-group-panel="method"]').textContent(),/銀のスプーン ×1/);await useBagGear('method','[data-pick-lure="silverSpoon"]');assert.equal(await value('s.fishingMethod'),'lure');assert.equal(await value('s.selectedRod'),'lureRod');assert.equal(await value('s.lures.silverSpoon'),1);
  await useBagGear('fight','[data-fight-mode="nushi"]');await useBagGear('rod','[data-pick-rod="tideMaster"]');await useBagGear('hook','[data-pick-hook="large"]');
  await press('[data-inventory-tab="equipment"]');await press('[data-compact-group="hands"]');await useBagGear('hands','[data-equip-hand="gloves"]');await layout('hands-equipped');await press('[data-compact-group="vehicles"]');await useBagGear('vehicles','[data-equip-vehicle="tarai"]');await layout('boat-equipped');
  const saved=await snapshot();await press('#inventory [data-close]');await page.reload({waitUntil:'domcontentloaded'});await start();assert.deepEqual(await snapshot(),saved);
  const cases=[['kawayoshinobori','river','river','small',20],['utsubo','sea','liveMinnow','large',80],['buri','sea','liveMinnow','large',80]],captures=[];let distanceResult;
  for(const mode of ['gauge','nushi'])for(const [id,zone,bait,hook,distance]of cases){
   await page.evaluate(({mode,zone,bait,hook})=>{hideCatchCard();Object.assign(s,{fightMode:mode,fishingMethod:'bait',selectedRod:'tideMaster',selectedBait:bait,selectedHook:hook,x:zone==='sea'?210:123,y:zone==='sea'?104:92});cast({zone,waterZone:zone,waterX:s.x,waterY:s.y+6});},{mode,zone,bait,hook});await press('#wait');await press('#beginCast');const prior=await snapshot();
   await page.evaluate(({id,zone,distance})=>{clearInterval(timer);timer=0;battle.cast=distance;const spot=zone+'-'+(distance<34?'shallow':distance<67?'mid':'deep');window.v248Random=Math.random;for(let n=0;n<10000;n++){Math.random=()=>(n+.5)/10000;if(pick(distance,spot)?.id===id)return;}throw Error('no normal encounter '+id);},{id,zone,distance});
   await press('#pull');await page.evaluate(()=>battleTick());for(let i=0;i<40&&await value('battle.phase')==='cast-flight';i++)await page.clock.runFor(40);assert.equal(await value('battle.phase'),'wait');
   await page.evaluate(()=>{Math.random=window.v248Random;battle.biteAt=Date.now();battle.biteShownAt=null;syncBitePhase();});await press('#pull');await page.evaluate(()=>{clearInterval(timer);timer=0;finishHookReveal();renderBattleFish();});assert.equal(await value('battle.phase'),'fight');assert.equal(await value('battle.f.id'),id);assert.equal(await value('battle.fightMode'),mode);
   await page.waitForFunction(id=>{const c=document.querySelector('#battleFish canvas');return c?.dataset.artSpecies===id&&c.getContext('2d').getImageData(0,0,c.width,c.height).data.some((v,i)=>i%4===3&&v>100);},id);
   if(mode==='nushi'&&id==='kawayoshinobori'){
    await page.evaluate(()=>{if(battle.mood.calm)chooseFishMood();battle.nextMood=Date.now()+6000;battle.gillWash=null;battle.retrieval=0;battle.nushiYielded=true;battle.x=fishSwimBounds().maxX;battle.retrievalDelta=0;advanceUnderwaterTravel();drawBattle();battleTick();});const from=await value('ShuFishing.remainingMeters(battle)'),camera=await value('battle.underwaterCamera.offset');await page.clock.runFor(3600);
    const to=await value('ShuFishing.remainingMeters(battle)');assert.ok(to>from+.7);assert.ok(await value('battle.underwaterCamera.offset')>camera);assert.equal(Number((await page.locator('#distanceLabel').textContent()).match(/(\d+)m/)[1]),Math.ceil(to));distanceResult={from,to,atRightEdge:true};await shot('nushi-running-distance');
    await page.evaluate(()=>{chooseFishMood();battle.nextMood=ShuFishing.beginWindow(battle,battle.mood,500,Date.now(),()=>1);drawBattle();});await hold(true);await page.clock.runFor(360);assert.ok(await value('ShuFishing.remainingMeters(battle)')<to);await shot('nushi-pulling-distance');await hold(false);
    let attempts=0;for(;attempts<600&&await value('battle?.phase')==='fight';attempts++){const phase=await page.locator('#fishScene').getAttribute('data-nushi-phase');await hold(['slack','pulling'].includes(phase)&&!await page.locator('#fishScene').evaluate(n=>n.classList.contains('gill-wash')));await page.clock.runFor(120);}assert.equal(await value('battle?.phase'),'landing');await hold(false);distanceResult.nativeLanding=true;
   }else await page.evaluate(()=>{battle.retrieval=1;surfaceCatch();});
   await page.clock.runFor(1250);assert.equal(await value('s.caught.'+id),(prior.caught[id]||0)+1);assert.equal(await value('s.baits.'+bait),prior.baits[bait]-1);await shot(id+'-'+mode+'-caught');captures.push({id,mode});
  }
  await page.evaluate(()=>{hideCatchCard();save();});await page.reload({waitUntil:'domcontentloaded'});await start();for(const [id]of cases)assert.equal(await value('s.caught.'+id),2);assert.equal(await value('fish.length'),roster.total);assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('V248_PASS '+JSON.stringify({viewport,mobile,dpr:options.dpr||1,layouts:layouts.map(({name,rows})=>({name,rows})),distance:distanceResult,captures,saveReload:true,errors:errors.length,httpErrors:failed.length}));
 }finally{if(held)await hold(false).catch(()=>{});await context.close();if(!options.browser)await browser.close();}
};
