const {planVillageRoute,villageStep}=require('./browser-reference-village-evidence.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs');
module.exports=async function villageSam(url,mobile=false,options={}){
 const viewport=options.viewport||(mobile?{width:844,height:390}:{width:1280,height:720}),dir=path.join(__dirname,'browser-evidence-village-sam');fs.mkdirSync(dir,{recursive:true});
 const browser=await chromium.launch({headless:true}),context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,deviceScaleFactor:options.dpr||1,locale:'ja-JP',serviceWorkers:'block'});
 const initial={...seed(),x:10,y:79,direction:'right',money:10000,gameMinutes:600,soundEnabled:false};
 await context.addInitScript(({key,state})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));},{key:saveKey,state:initial});
 const page=await context.newPage(),errors=[],failed=[],resources=[],visits=[];let walked=0;
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{const name=new URL(r.url()).pathname;if(r.status()>=400)failed.push(r.status()+' '+name);if(name.endsWith('.png')&&r.status()===200)resources.push(name);});
 const press=q=>page.locator(q)[mobile?'tap':'click'](),value=q=>page.evaluate(q=>JSON.parse(JSON.stringify(eval(q))),q);
 const state=()=>value('({x:s.x,y:s.y,direction:s.direction})');
 const progress=()=>value('({money:s.money,hp:s.hp,time:s.gameMinutes,caught:s.caught,baits:s.baits,equipment:s.equipment,pet:s.petLife,story:s.lakeStory,quests:s.questCompletions,memories:s.catchMemories,records:s.fishCatchRecords,mode:s.fightMode})');
 const shot=name=>page.screenshot({path:path.join(dir,viewport.width+'x'+viewport.height+'-'+name+'.png')});
 async function start(){await require('./browser-start-adventure.cjs')(page,mobile);await page.clock.runFor(240);if(await page.locator('#lakeIntroSkip').isVisible()){await press('#lakeIntroSkip');await page.clock.runFor(240);}await page.waitForFunction(()=>document.querySelector('#worldPixels').style.backgroundImage==='none');await page.evaluate(()=>{Math.random=()=>.999999;});}
 async function walkTo(target){
  const predicate=`(x,y,d)=>Math.hypot(x-${target.x},y-${target.y})<=1&&d===${JSON.stringify(target.direction)}`;
  const route=await page.evaluate(planVillageRoute,{predicate,destination:target});
  for(const d of route){const expected=await page.evaluate(villageStep,d);await press('[data-move="'+d+'"]');await page.clock.runFor(50);const actual=await state();assert.equal(await value('s.mapRegion'),'village');assert.equal(await value('playerHomeIsActive()'),false);assert.equal(actual.x,expected.x);assert.equal(actual.y,expected.y);walked++;}
  const at=await state();assert.ok(Math.hypot(at.x-target.x,at.y-target.y)<=1);visits.push({name:target.name,...at});await page.clock.runFor(700);
  // CSS transitions use the real rendering clock. Let feet and the following
  // dog finish their normal motion before measuring or recording a screen.
  await page.waitForTimeout(700);
  const feet=await page.evaluate(()=>{const p=document.querySelector('#player').getBoundingClientRect(),m=document.querySelector('#map').getBoundingClientRect();return {dx:Math.abs(p.x+p.width/2-(m.x+m.width*s.x/240)),dy:Math.abs(p.bottom-(m.y+m.height*s.y/135))};});
  assert.ok(feet.dx<1&&feet.dy<1,'visible player feet reach the actual collision position '+JSON.stringify(feet));
 }
 try{
  await page.clock.install({time:new Date('2026-10-22T03:00:00Z')});await page.clock.pauseAt('2026-10-22T03:00:01Z');await page.goto(url,{waitUntil:'domcontentloaded',timeout:90000});await start();
  const before=await progress();
  const master=await page.evaluate(()=>({path:new URL(ShuVillageReleaseCandidate.mapURL,location.href).pathname,source:ShuSceneLayers.get('world').source,verified:ShuVillageReference.source.asset,sha256:ShuVillageReleaseCandidate.mapSHA256}));
  assert.ok(resources.includes(master.path),'manifest-pinned village master actually loaded');assert.match(master.verified,/^blob:/);assert.equal(master.source,master.verified,'world paints the exact verified map bytes');assert.match(master.sha256,/^[a-f0-9]{64}$/);
  const fronts=await page.evaluate(()=>({sam:ShuVillageReference.landmarks['sam-shop'],market:ShuVillageReference.landmarks['fish-market'],quay:ShuVillageReference.anchor(1460,640)}));
  const sam=name=>({name,x:fronts.sam.x,y:fronts.sam.y,direction:'up'});
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),JSON.stringify(initial),'migration leaves original legacy bytes intact');
  await walkTo(sam('sam-from-home'));assert.equal(await value('isAtSamShopEntrance()'),true);
  const controls=await page.evaluate(()=>['#action',...['up','right','down','left'].map(d=>'[data-move="'+d+'"]')].map(q=>{const b=document.querySelector(q),r=b.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {q,width:r.width,height:r.height,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,unblocked:top===b||b.contains(top)};}));
  const controlFit=controls.every(c=>c.width>=44&&c.height>=44&&c.inside&&c.unblocked);assert.ok(controlFit,'landscape controls fit and accept touches '+JSON.stringify(controls));
  const at=await state();await shot('sam-step-arrival');await press('#action');await page.locator('#store.open').waitFor();assert.deepEqual(await progress(),before);
  const fit=await page.locator('#store').evaluate(n=>{const r=n.getBoundingClientRect(),b=n.querySelector('[data-close]').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight+1&&b.width>=44&&b.height>=44&&b.bottom<=innerHeight+1;});assert.ok(fit,'shop and exit fit');
  await require('./compact-ui-helpers.cjs').pressProduct(page,'#store [data-buy-bait="worm"]',mobile);const bought=await progress();assert.equal(bought.money,before.money-120);assert.equal(bought.baits.worm,before.baits.worm+3);assert.deepEqual({...bought,money:before.money,baits:before.baits},before);await shot('sam-buy');
  await press('#store [data-close]');assert.deepEqual(await state(),at);
  await walkTo({name:'fish-market-delivery-route',x:fronts.market.x,y:fronts.market.y,direction:'up'});assert.equal(await value('nearbyWorldLandmark().id'),'fish-market');const market=await state();await press('#action');await page.locator('#locationInterior.open').waitFor();assert.equal(await value('activeLocationId'),'fish-market');await press('#locationInterior [data-close]');assert.deepEqual(await state(),market);
  await walkTo(sam('sam-from-market'));await shot('sam-harbor-path');
  await walkTo({name:'east-quay',x:fronts.quay.x,y:fronts.quay.y,direction:'down'});await shot('east-quay');
  const feet=await page.evaluate(()=>[...document.querySelectorAll('#worldLifeLayer .world-life-resident')].filter(n=>n.getClientRects().length).every(n=>isWalkableWorld(parseFloat(n.style.left)*2.4,parseFloat(n.style.top)*1.35)));assert.ok(feet,'NPC feet stay on walkable land');
  // Visiting the east quay unlocks the harbor on the travel map.
  const afterHarbor={...bought,story:{...bought.story,visited:{...bought.story.visited,harbor:true}}};
  await walkTo(sam('sam-before-save'));assert.deepEqual(await progress(),afterHarbor);
  const savedAt=await state();assert.equal(await page.evaluate(()=>save()),true);
  const persisted=await page.evaluate(()=>JSON.parse(ShuVillageProductionSession.read(1).raw));
  assert.equal(persisted.money,bought.money);assert.deepEqual(persisted.baits,bought.baits);
  await page.reload({waitUntil:'domcontentloaded'});await start();
  assert.deepEqual(await state(),savedAt);assert.deepEqual(await progress(),afterHarbor);await shot('sam-reloaded');
  await press('#action');await page.locator('#store.open').waitFor();await press('#store [data-close]');assert.deepEqual(await state(),savedAt);assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),JSON.stringify(initial),'old save bytes stay intact after purchase and reload');assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('VILLAGE_SAM_PASS '+JSON.stringify({viewport,mobile,dpr:options.dpr||1,walked,visits,master,newShopArt:true,controlsFit:controlFit,realMovement:true,purchase:true,exitFeetPreserved:true,marketConnection:true,npcFeet:true,saveReload:true,progressPreserved:true,errors:0,httpErrors:0}));
 }catch(error){await shot('failure').catch(()=>{});console.error('VILLAGE_SAM_FAILURE '+JSON.stringify({state:await state().catch(()=>null),errors,failed,resources,visits}));throw error;}finally{await context.close();await browser.close();}
};
