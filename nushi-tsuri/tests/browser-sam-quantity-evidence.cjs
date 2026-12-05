// Synthetic local browser evidence; never reads a user's save or publishes code.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {seed,saveKey}=require('./game-harness.cjs');
const {planVillageRoute,villageStep,villageDestination}=require('./browser-reference-village-evidence.cjs');
const root=path.resolve(__dirname,'..'),directory=path.join(__dirname,'sam-quantity-evidence');
const screens=[{width:740,height:320,mobile:true,dpr:1},{width:820,height:366,mobile:true,dpr:1.875},{width:844,height:390,mobile:true,dpr:1},{width:1280,height:720,mobile:false,dpr:1}];
async function run(url,screen){
 const {chromium}=require('playwright');
 const browser=await chromium.launch({headless:true,...(process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE?{executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE}:{})});
 const context=await browser.newContext({viewport:{width:screen.width,height:screen.height},isMobile:screen.mobile,hasTouch:screen.mobile,deviceScaleFactor:screen.dpr,locale:'ja-JP',serviceWorkers:'block'});
 const page=await context.newPage(),errors=[],httpErrors=[],checks=[];let moveDiagnostic=null;
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)httpErrors.push(r.status()+' '+new URL(r.url()).pathname);});
 const press=q=>page.locator(q)[screen.mobile?'tap':'click']();
 const state=()=>page.evaluate(()=>({money:s.money,corn:s.baits.corn}));
 const enter=async()=>{
  await page.waitForFunction(()=>globalThis.ShuVillageReleaseGate?.started===true);
  await require('./browser-start-adventure.cjs')(page,screen.mobile);
  if(await page.locator('#lakeIntroSkip').isVisible())await press('#lakeIntroSkip');
  assert.equal(await page.evaluate(()=>ShuVillageReference.enabled),true,'actual production reference geometry');
  // Legacy coordinates are only a migration fixture, not the current shop door.
  // Plan against live collision geometry; execute each step through real controls.
  const goal="(x,y,d)=>inWorldRect(x,y,ShuVillageReference.geometry.samShopInteractionBounds)&&d==='up'";
  const destination=await page.evaluate(villageDestination,'sam-shop');
  const route=await page.evaluate(planVillageRoute,{predicate:goal,destination});
  await page.evaluate(()=>{window.__samMoveEvents=[];document.addEventListener('pointerdown',e=>{if(e.target.closest('[data-move]'))window.__samMoveEvents.push({direction:e.target.closest('[data-move]').dataset.move,pointerType:e.pointerType,time:performance.now(),forage:forageDiscoveryInProgress});},true);});
  for(const direction of route){
   // A dog-discovery animation intentionally disables movement. Wait for that
   // known finite activity BEFORE issuing a tap, never retry a lost tap.
   if(await page.evaluate(()=>forageDiscoveryInProgress)){
    checks.push({name:'wait-for-dog-discovery-before-input',direction});
    await page.waitForFunction(()=>!forageDiscoveryInProgress,null,{timeout:8000});
   }
   const before=await page.evaluate(()=>({x:s.x,y:s.y,forage:forageDiscoveryInProgress,rescue:rescueInProgress,homeTransition:playerHomeState.transitioning,home:playerHomeIsActive(),battle:!!battle,suspended:ShuVillageSaveRuntime.isSuspended(),modals:[...document.querySelectorAll('.modal.open')].map(n=>n.id),events:window.__samMoveEvents.length}));
   assert.ok(!before.forage&&!before.rescue&&!before.homeTransition&&!before.home&&!before.battle&&!before.suspended&&!before.modals.length,'shop route is input-ready '+JSON.stringify(before));
   const expected=await page.evaluate(villageStep,direction);
   moveDiagnostic={direction,before,expected};
   await press(`[data-move="${direction}"]`);
   const actual=await page.evaluate(()=>({x:s.x,y:s.y,region:s.mapRegion}));
   const input=await page.evaluate(()=>({events:window.__samMoveEvents.slice(-4),count:window.__samMoveEvents.length,forage:forageDiscoveryInProgress,hold:!!moveHoldInterval,modals:[...document.querySelectorAll('.modal.open')].map(n=>n.id)}));
   moveDiagnostic={direction,before,expected,actual,input};
   assert.equal(input.count,before.events+1,'exactly one pointerdown per directional tap '+JSON.stringify(moveDiagnostic));
   assert.equal(actual.region,'village');
   assert.ok(Math.abs(actual.x-expected.x)<1e-7&&Math.abs(actual.y-expected.y)<1e-7,'actual directional input follows collision-safe shop route '+JSON.stringify(moveDiagnostic));
  }
  assert.equal(await page.evaluate(()=>isAtSamShopEntrance()&&isWalkableWorld(s.x,s.y)&&s.direction==='up'),true,'at actual painted Sam entrance');
  checks.push({name:'actual-sam-entrance',steps:route.length,...await page.evaluate(()=>({x:s.x,y:s.y,bounds:ShuVillageReference.geometry.samShopInteractionBounds}))});
  if(await page.evaluate(()=>forageDiscoveryInProgress))await page.waitForFunction(()=>!forageDiscoveryInProgress,null,{timeout:8000});
  await press('#action');await page.locator('#store.open').waitFor();
 };
 const book=page.locator('#store .journal-sam');
 const item=id=>book.locator('[data-journal-item="'+id+'"]');
 const quantity=book.locator('[data-journal-quantity]');
 const buy=book.locator('[data-journal-buy]');
 const choose=async id=>{
  if(!await item(id).isVisible()){
   const previous=book.locator('[data-journal-page="-1"]');
   while(await previous.isVisible()&&await previous.isEnabled())await previous[screen.mobile?'tap':'click']();
  }
  while(!await item(id).isVisible()){
   const next=book.locator('[data-journal-page="1"]');
   assert.ok(await next.isVisible()&&await next.isEnabled(),'product is on a reachable page: '+id);
   await next[screen.mobile?'tap':'click']();
  }
  await item(id)[screen.mobile?'tap':'click']();
 };
 async function shot(name){
  const metrics=await book.evaluate(el=>{
   const root=el.closest('#store');
   const visible=n=>n.getClientRects().length>0;
   const buttons=[...el.querySelectorAll('button,input')].filter(visible).map(n=>{
    const rect=n.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
    let left=0,top=0,right=innerWidth,bottom=innerHeight;
    for(let a=n.parentElement;a;a=a.parentElement){
     const box=a.getBoundingClientRect(),style=getComputedStyle(a);
     if(style.overflowX!=='visible'){left=Math.max(left,box.left+a.clientLeft);right=Math.min(right,box.left+a.clientLeft+a.clientWidth);}
     if(style.overflowY!=='visible'){top=Math.max(top,box.top+a.clientTop);bottom=Math.min(bottom,box.top+a.clientTop+a.clientHeight);}
     if(style.position==='fixed')break;
    }
    return {text:n.innerText||n.getAttribute('aria-label'),width:rect.width,height:rect.height,
     inside:rect.top>=top-1&&rect.bottom<=bottom+1&&rect.left>=left-1&&rect.right<=right+1,
     reachable:[[cx,cy],[rect.left+2,cy],[rect.right-2,cy],[cx,rect.top+2],[cx,rect.bottom-2]].every(([x,y])=>n.contains(document.elementFromPoint(x,y)))};
   });
   const shelf=el.querySelector('.journal-products').getBoundingClientRect(),dock=el.querySelector('.journal-checkout').getBoundingClientRect();
   const layout=root.querySelector('.shop-layout').getBoundingClientRect(),room=root.querySelector('.shop-interior').getBoundingClientRect();
   const keeper=root.querySelector('.shopkeeper-sam-svg'),actors=root.querySelector('#shopActors').getScreenCTM();
   const head=new DOMPoint(keeper.x.baseVal.value,keeper.y.baseVal.value).matrixTransform(actors);
   const feet=new DOMPoint(keeper.x.baseVal.value+keeper.width.baseVal.value,keeper.y.baseVal.value+keeper.height.baseVal.value).matrixTransform(actors);
   const counterVisible=head.x>=shelf.right && feet.x<=dock.left &&
     feet.y>el.querySelector('.journal-tabs').getBoundingClientRect().bottom && head.y<layout.bottom;
   return {buttons,productCount:el.querySelectorAll('[data-journal-item]').length,distinctColumns:shelf.right<=dock.left+1,
    fullRoom:room.width>=layout.width-1&&room.height>=layout.height-1,counterVisible,
    horizontal:root.scrollWidth-root.clientWidth,vertical:root.scrollHeight-root.clientHeight,
    count:el.querySelector('[data-journal-quantity]').value,pack:el.querySelector('.journal-pack').innerText,
    stock:el.querySelector('.journal-stock').innerText,total:el.querySelector('.journal-total').innerText,balance:el.querySelector('.journal-balance').innerText};
  });
  checks.push({name,...metrics});await page.screenshot({path:path.join(directory,`${screen.width}x${screen.height}-${name}.png`)});
  assert.ok(metrics.productCount>=4&&metrics.productCount<=6,name+': four to six products on this bait shelf');
  assert.ok(metrics.distinctColumns,name+': shelf and checkout sit side by side');
  assert.ok(metrics.fullRoom&&metrics.counterVisible,name+': Sam and the painted room remain visible between the sales panels');
  assert.ok(metrics.horizontal<=1&&metrics.vertical<=1,name+': fits the shop window');
  for(const control of metrics.buttons){
   assert.ok(control.inside&&control.reachable,name+': visible and unobscured control '+control.text);
   assert.ok(control.width>=43.99&&control.height>=43.99,name+': at least 44px '+control.text);
  }
  return metrics;
 }
 const legacyRaw=JSON.stringify({...seed(),money:10000,baits:{corn:92},x:197,y:91,direction:'up',soundEnabled:false});
 try{
  await context.addInitScript(({key,raw})=>{if(!localStorage.getItem(key))localStorage.setItem(key,raw);localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));},{key:saveKey,raw:legacyRaw});
  await page.goto(url,{waitUntil:'load'});await enter();
  await book.waitFor();await shot('shelf');
  const original=await state();assert.deepEqual(original,{money:10000,corn:92});
  await choose('corn');assert.deepEqual(await state(),original,'selecting a product never buys it');
  await press('[data-journal-preset="100"]');
  const hundred=await shot('100-sets');
  assert.equal(hundred.count,'100');assert.match(hundred.pack,/100セット\s*→\s*300個/);
  assert.match(hundred.total,/26,000円/);assert.match(hundred.balance,/16,000円/);
  assert.ok(await buy.isDisabled());assert.deepEqual(await state(),original);
  await quantity.fill('20');await quantity.press('Tab');
  const twenty=await shot('20-sets');
  assert.equal(twenty.count,'20');assert.match(twenty.pack,/1セット\s*3個/);assert.match(twenty.pack,/20セット\s*→\s*60個/);
  assert.match(twenty.total,/5,200円/);assert.match(twenty.stock,/92\s*→\s*152個/);assert.match(twenty.balance,/4,800円/);
  await press('[data-journal-category="dog"]');assert.deepEqual(await state(),original,'leaving an unconfirmed quote does not buy');
  await press('[data-journal-category="bait"]');assert.equal(await item('corn').getAttribute('aria-pressed'),'true');
  assert.equal(await quantity.inputValue(),'20','the retained quantity is shown on the counter');
  await buy.focus();await page.keyboard.press('Enter');await page.keyboard.press('Enter');
  assert.deepEqual(await state(),{money:4800,corn:152},'keyboard purchase debits once');
  assert.match(await item('corn').innerText(),/所持\s*152個/);
  assert.ok(await buy.isDisabled(),'cannot purchase without enough money');const poor=await shot('insufficient');
  assert.match(poor.balance,/400円/);assert.deepEqual(await state(),{money:4800,corn:152});
  await press('[data-journal-preset="5"]');const five=await shot('5-sets');assert.equal(five.count,'5');
  assert.match(five.pack,/5セット\s*→\s*15個/);assert.match(five.total,/1,300円/);
  await press('#store [data-close]');await press('#action');await page.locator('#store.open .journal-sam').waitFor();
  assert.equal(await quantity.count(),1,'reopening the shop keeps a single checkout');
  await page.reload({waitUntil:'load'});await enter();assert.deepEqual(await state(),{money:4800,corn:152},'purchase survives reload');
  const storedPurchase=await page.evaluate(()=>JSON.parse(ShuVillageProductionSession.read(1).raw));
  assert.deepEqual({money:storedPurchase.money,corn:storedPurchase.baits.corn},{money:4800,corn:152},'purchase persisted in production generation');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),legacyRaw,'original legacy bytes untouched after purchase and reload');
  await page.evaluate(()=>{s.money=100000;renderSamShop();});
  await choose('corn');await press('[data-journal-preset="100"]');
  assert.deepEqual(await state(),{money:100000,corn:152});
  await press('[data-journal-buy]');assert.deepEqual(await state(),{money:74000,corn:452});
  await press('[data-journal-category="tackle"]');await choose('moroko');
  const beforeExpensive=await state();await buy[screen.mobile?'tap':'click']();
  assert.ok(await book.locator('[data-journal-cancel]').isVisible(),'expensive purchase requests confirmation');
  assert.deepEqual(await state(),beforeExpensive,'first high-value tap leaves wallet alone');
  await press('[data-journal-cancel]');assert.deepEqual(await state(),beforeExpensive,'cancel keeps the wallet');
  await choose('youngBamboo');
  assert.equal(await book.locator('[data-journal-preset="100"]').isVisible(),false,'unique rods are sold singly');
  await buy.focus();await page.keyboard.press('Enter');assert.ok(await buy.isDisabled(),'owned rod cannot be bought twice');
  assert.ok(await page.evaluate(()=>s.ownedRods.includes('youngBamboo')),'selected unique rod is in the bag');
  assert.ok(await item('youngBamboo').evaluate(n=>document.activeElement===n),'keyboard focus returns to the selected owned rod');
  assert.equal(await page.evaluate(key=>localStorage.getItem(key),saveKey),legacyRaw,'legacy fixture stays immutable through equipment purchase');
  assert.deepEqual(errors,[]);assert.deepEqual(httpErrors,[]);
  fs.writeFileSync(path.join(directory,`${screen.width}x${screen.height}-result.json`),JSON.stringify({screen,passed:true,checks,errors,httpErrors},null,2));
  console.log(`SAM_QUANTITY_PASS ${screen.width}x${screen.height}: pack size, units, total, cancel, purchase, insufficient funds, preset, reopen, reload`);
 }catch(error){await page.screenshot({path:path.join(directory,`${screen.width}x${screen.height}-failure.png`)}).catch(()=>{});fs.writeFileSync(path.join(directory,`${screen.width}x${screen.height}-failure.json`),JSON.stringify({screen,error:error.stack,checks,errors,httpErrors,moveDiagnostic},null,2));throw error;}
 finally{await context.close();await browser.close();}
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav'};
async function main(){
 fs.mkdirSync(directory,{recursive:true});
 const server=http.createServer((request,response)=>{try{const name=new URL(request.url,'http://localhost').pathname.replace(/^\/nushi-tsuri\//,'')||'index.html',file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('path');response.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(response);}catch{response.writeHead(404);response.end();}});
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 try{for(const screen of screens)await run(`http://127.0.0.1:${server.address().port}/nushi-tsuri/`,screen);}finally{await new Promise(resolve=>server.close(resolve));}
}
module.exports={run,screens};
if(require.main===module)main().catch(error=>{console.error(error);process.exitCode=1;});
