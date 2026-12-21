const {pressCastOption}=require('./browser-cast-option.cjs');
// Real shop and equipment clicks on a newly created adventure. Position/funds
// fixtures isolate the feature; hook ownership is acquired only by purchasing.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const {pressProduct,revealProduct}=require('./compact-ui-helpers.cjs');
const {assertRelease}=require('./browser-release.cjs');
const enter=require('./browser-start-adventure.cjs');
const {planVillageRoute,villageStep,villageDestination}=require('./browser-reference-village-evidence.cjs');
const root=path.resolve(__dirname,'..'),dir=path.resolve(process.env.HOOK_PURCHASES_EVIDENCE_DIR||'/tmp/hook-purchases-evidence');
const screens=[{width:1280,height:720,mobile:false},{width:844,height:390,mobile:true},{width:820,height:366,mobile:true}];
async function run(url,screen){
 const {width,height,mobile}=screen,browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 const context=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'ja-JP',serviceWorkers:'block'}),page=await context.newPage(),errors=[],httpErrors=[];
 page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(url))httpErrors.push(r.status()+' '+r.url());});
 const pick=q=>pressCastOption(page,q,mobile);
 const press=q=>page.locator(q)[mobile?'tap':'click'](),act=q=>pressProduct(page,q,mobile),shot=name=>page.screenshot({path:path.join(dir,`${width}x${height}-${name}.png`)});
 const stock=()=>page.evaluate(()=>({money:s.money,ownedHooks:[...s.ownedHooks],selectedHook:s.selectedHook,baits:{...s.baits},lures:{...s.lures},time:s.gameMinutes}));
 async function start(fresh){
  await enter(page,mobile,{slot:1,isNew:fresh});
  await page.clock.runFor(240);
  if(fresh){
   await press('#lakeIntroSkip');
   await enter.chooseSolo(page,mobile);
  }
  assert.equal(await page.locator('.modal.open').count(),0);
 }
 async function openBag(){await press('#menu');await press('[data-field-menu-target="items"]');await press('[data-inventory-tab="tackle"]');await press('[data-compact-group="hook"]');}
 // Explicit fishing-position fixture, resolved against current water geometry.
 // The old (127,56) point no longer reaches the repainted lake within cast range.
 async function setPlace(){await page.evaluate(()=>{s.mapRegion='village';s.x=127;s.y=56;s.direction='up';s.dogFollowing=false;s.forageCycle={version:1,dayIndex:0,period:'morning',expiresAt:620,active:{},harvested:[],dogFound:[]};
  while(s.y>=40&&!(isWalkableWorld(s.x,s.y)&&fishingWaterNearPlayer()?.zone==='lake'&&!nearbyWorldLandmark()&&!nearbyRival()&&!nearbyTournamentNpc()))s.y-=.5;
  if(s.y<40)throw Error('No valid lake casting fixture near prior shoreline');render();});await page.clock.runFor(3000);
  assert.equal(await page.evaluate(()=>fishingWaterNearPlayer()?.zone==='lake'),true,'fixture reaches actual current lake before cast controls');}

 async function shop(){
  await page.evaluate(()=>{s.dogFollowing=false;s.forageCycle={version:1,dayIndex:0,period:'morning',expiresAt:620,active:{},harvested:[],dogFound:[]};});
  assert.equal(await page.evaluate(()=>ShuVillageReference.enabled&&s.mapRegion==='village'&&isWalkableWorld(s.x,s.y)),true,'production shop route starts on actual village ground');
  const goal="(x,y,d)=>inWorldRect(x,y,ShuVillageReference.geometry.samShopInteractionBounds)&&d==='up'";
  const destination=await page.evaluate(villageDestination,'sam-shop');
  const route=await page.evaluate(planVillageRoute,{predicate:goal,destination});
  for(const direction of route){
   const expected=await page.evaluate(villageStep,direction);
   await press(`[data-move="${direction}"]`);await page.clock.runFor(50);
   const actual=await page.evaluate(()=>({x:s.x,y:s.y,region:s.mapRegion}));
   assert.equal(actual.region,'village');assert.ok(Math.abs(actual.x-expected.x)<1e-7&&Math.abs(actual.y-expected.y)<1e-7,'actual shop-route controls respect collisions');
  }
  await page.clock.runFor(700);
  assert.equal(await page.evaluate(()=>isAtSamShopEntrance()&&isWalkableWorld(s.x,s.y)&&s.direction==='up'),true,'at current reference Sam door, not old fixture (197,91)');
  await press('#action');await page.locator('#store.open').waitFor();await press('#store [data-journal-category="tackle"]');await press('#store [data-journal-group="hooks"]');
 }
 async function assertFit(selector){const fit=await page.locator(selector).evaluate(n=>{const r=n.getBoundingClientRect(),top=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return {width:r.width,height:r.height,inside:r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1,unblocked:top===n||n.contains(top)};});assert.ok(fit.width>=44&&fit.height>=44&&fit.inside&&fit.unblocked,selector+' '+JSON.stringify(fit));}
 try{
  await context.addInitScript(()=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));window.purchasePointers=[];document.addEventListener('pointerdown',e=>purchasePointers.push(e.pointerType));});
  await page.clock.install({time:new Date('2026-11-06T14:00:00Z')});await page.clock.pauseAt('2026-11-06T14:00:01Z');await page.goto(url,{waitUntil:'load'});await start(true);await assertRelease(page);
  let state=await stock();assert.equal(state.money,300);assert.deepEqual(state.ownedHooks,['medium']);assert.equal(state.selectedHook,'medium');
  await openBag();
  for(const id of ['small','medium','large','micro','carp'])assert.equal(await page.locator(`#inventory [data-pick-hook="${id}"]`).isDisabled(),id!=='medium');
  await revealProduct(page,'#inventory [data-pick-hook="micro"]',mobile);assert.match(await page.locator('#inventory [data-pick-hook="micro"]').getAttribute('data-compact-action-label'),/未購入/);await shot('fresh-unowned');await press('#inventory [data-close]');
  await shop();assert.equal(await page.locator('#store [data-journal-item]').count(),4);await assertFit('#store [data-journal-group="hooks"]');await assertFit('#store [data-close]');
  await act('#store [data-buy-hook="large"]');assert.deepEqual(await stock(),state);assert.equal(await page.locator('#store [data-journal-buy]').isDisabled(),true);await shot('insufficient');
  await act('#store [data-buy-hook="small"]');state=await stock();assert.equal(state.money,100);assert.deepEqual(state.ownedHooks,['medium','small']);assert.equal(await page.locator('#store [data-journal-buy]').isDisabled(),true);assert.equal(state.selectedHook,'medium');await shot('bought-small');
  await press('#store [data-close]');await openBag();await act('#inventory [data-pick-hook="small"]');assert.equal((await stock()).selectedHook,'small');await press('#inventory [data-close]');
  await page.reload({waitUntil:'load'});await start(false);state=await stock();assert.equal(state.money,100);assert.deepEqual(state.ownedHooks,['medium','small']);assert.equal(state.selectedHook,'small');
  // A secret-bait fixture must not acquire or auto-equip an unpaid large hook.
  await page.evaluate(()=>{s.baits.nushiSecret=2;s.baits.worm=20;render();});await setPlace();await press('#action');assert.equal(await page.evaluate(()=>battle.phase),'prep');await press('#wait');await press('[data-cast-tackle="bait"]');await pick('#tackle [data-pick-bait="nushiSecret"]');assert.equal((await stock()).selectedHook,'small');await press('[data-cast-tackle="hook"]');assert.equal(await page.locator('#tackle [data-pick-hook="large"]').isDisabled(),true);assert.match(await page.locator('#castTackleSummary').textContent(),/サムの店.*400円/);await shot('secret-needs-purchase');const blocked=await stock();await press('#beginCast');assert.equal(await page.evaluate(()=>battle.phase),'prep');assert.deepEqual(await stock(),blocked);await press('#cancelTacklePreparation');assert.equal(await page.evaluate(()=>battle),null);
  // Give funds, not tackle. All remaining ownership changes use real purchases.
  await page.evaluate(()=>{s.money=2000;render();});await shop();
  for(const [id,price]of [['large',400],['micro',600],['carp',800]]){const before=await stock();await act(`#store [data-buy-hook="${id}"]`);const after=await stock();assert.equal(after.money,before.money-price);assert.equal(after.ownedHooks.filter(h=>h===id).length,1);assert.equal(await page.locator('#store [data-journal-buy]').isDisabled(),true);assert.equal(await page.locator('#store [data-journal-group="hooks"]').getAttribute('aria-pressed'),'true');}
  assert.equal((await stock()).money,200);await shot('all-purchased');await press('#store [data-close]');await setPlace();await press('#action');await press('#wait');await press('[data-cast-tackle="bait"]');await pick('#tackle [data-pick-bait="nushiSecret"]');assert.equal((await stock()).selectedHook,'large');await press('[data-cast-tackle="hook"]');assert.equal(await page.locator('#tackle [data-pick-hook="large"]').isDisabled(),false);await shot('secret-ready');
  await press('[data-cast-tackle="bait"]');await pick('#tackle [data-pick-bait="worm"]');await press('[data-cast-tackle="hook"]');await pick('#tackle [data-pick-hook="micro"]');
  const beforeCast=await stock();await press('#beginCast');await page.clock.runFor(240);await press('#pull');assert.equal(await page.evaluate(()=>battle.hook),'micro');assert.ok(await page.evaluate(()=>!!battle.specimen));
  for(let i=0;i<60&&await page.evaluate(()=>battle?.phase)==='cast-flight';i++)await page.clock.runFor(40);await press('#wait');const afterCast=await stock();assert.deepEqual(afterCast.ownedHooks,beforeCast.ownedHooks);assert.equal(afterCast.baits.worm,beforeCast.baits.worm-1);
  await page.reload({waitUntil:'load'});await start(false);assert.deepEqual((await stock()).ownedHooks,beforeCast.ownedHooks);await shop();for(const id of ['small','large','micro','carp']){await press(`#store [data-journal-item="${id}"]`);assert.equal(await page.locator('#store [data-journal-buy]').isDisabled(),true);}await shot('reload-owned');await press('#store [data-close]');
  assert.equal(await page.evaluate(()=>localStorage.getItem('nushi-inugoya-v2')),null,'new production adventure never writes a legacy save');
  const persisted=await page.evaluate(()=>JSON.parse(ShuVillageProductionSession.read(1).raw));assert.deepEqual(persisted.ownedHooks,(await stock()).ownedHooks,'ownership persists in production generation');
  if(mobile)assert.ok((await page.evaluate(()=>purchasePointers)).includes('touch'));assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
  fs.writeFileSync(path.join(dir,`${width}x${height}-result.json`),JSON.stringify({screen,fresh:true,prices:[200,400,600,800],insufficient:true,reload:true,secretBait:true,reusableCast:true,errors,httpErrors},null,2));console.log('HOOK_PURCHASES_PASS',width,height);
 }catch(error){await shot('failure').catch(()=>{});fs.writeFileSync(path.join(dir,`${width}x${height}-failure.json`),JSON.stringify({error:error.stack,errors,httpErrors,state:await stock().catch(()=>null),entrance:await page.evaluate(()=>({x:s.x,y:s.y,region:s.mapRegion,direction:s.direction,walkable:isWalkableWorld(s.x,s.y),atSam:isAtSamShopEntrance(),bounds:ShuVillageReference.geometry.samShopInteractionBounds,openModals:[...document.querySelectorAll('.modal.open')].map(n=>n.id)})).catch(()=>null)},null,2));throw error;}finally{await context.close();await browser.close();}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav'};
const server=http.createServer((req,res)=>{try{const name=new URL(req.url,'http://localhost').pathname.replace(/^\/nushi-tsuri\//,'')||'index.html',file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('path');res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);}catch{res.writeHead(404);res.end();}});
(async()=>{fs.mkdirSync(dir,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));try{for(const screen of screens)await run(process.env.HOOK_PURCHASES_BASE_URL||`http://127.0.0.1:${server.address().port}/nushi-tsuri/`,screen);}finally{await new Promise(r=>server.close(r));}})().catch(e=>{console.error(e);process.exitCode=1;});
