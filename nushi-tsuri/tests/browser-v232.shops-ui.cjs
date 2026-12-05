const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs'),{pressProduct,revealProduct}=require('./compact-ui-helpers.cjs');
module.exports=async function shopsUI(url,mobile=false,options={}){
 const viewport=options.viewport||(mobile?{width:844,height:390}:{width:1280,height:720}),day=188;
 const initial={...seed(),money:596209,hp:37,x:199,y:36,soundEnabled:false,gameMinutes:day*1440+360,
  caught:{moroko:1,isaki:1,madai:1,aji:1,funa:1,bass:1,nushi:1,coastNushi:1},items:{tomato:2,wildGreens:3,offeringDaikon:12},cookingIngredients:{fishFillet:3},preparedMeals:{bigFishPlate:1},rodCopies:{starGazer:3},ownedRods:['bamboo','starGazer'],rodLevels:{starGazer:0},
  petLife:{version:5,unlockedTanks:6,food:1165,selected:'pet-28',selectedTank:1,nextId:32,fish:[{uid:'pet-28',species:'isaki',tank:1,length:2400,bornSize:1400,origin:'shop',generation:0,sex:'female',acquiredDay:day-4,lastDay:day,fedDay:day-1,changedDay:day-1,water:90,health:90,careDays:4,stars:1,xp:106}]}};
 const browser=await chromium.launch({headless:true}),errors=[],failed=[],layouts=[];
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'ja-JP',deviceScaleFactor:options.dpr||1,serviceWorkers:'block'});
 try{
  await context.addInitScript(({state,key})=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},{state:initial,key:saveKey});
  const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/nushi-tsuri/.test(r.url()))failed.push(r.status()+' '+r.url());});
  const press=q=>pressProduct(page,q,mobile),plain=q=>page.locator(q)[mobile?'tap':'click']();
  const directory=path.join(__dirname,'browser-evidence-v232');fs.mkdirSync(directory,{recursive:true});
  const snapshot=()=>page.evaluate(()=>({money:s.money,time:s.gameMinutes,hp:s.hp,items:s.items,baits:s.baits,fish:s.petLife.fish,food:s.petLife.food,rods:s.ownedRods,copies:s.rodCopies,levels:s.rodLevels,hands:s.ownedHands,vehicles:s.ownedVehicles,equipment:s.equipment,caught:s.caught,meals:s.preparedMeals,ingredients:s.cookingIngredients,toys:s.ownedDogToys,treats:s.dogTreats,method:s.fishingMethod,mode:s.fightMode}));
  async function shot(name,scope){
   if(scope==='#store')await page.waitForFunction(()=>document.querySelector('#shopPixels').style.backgroundImage==='none');
   if(await page.locator(scope+' [data-pet-preview]:visible,'+scope+' [data-pet-specimen]:visible').count())await page.waitForFunction(scope=>[...document.querySelector(scope).querySelectorAll('[data-pet-preview],[data-pet-specimen]')].filter(n=>n.getClientRects().length).every(n=>{const c=n.querySelector('canvas'),r=n.getBoundingClientRect();if(!c||r.width<1||r.height<1)return false;const a=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;for(let i=3;i<a.length;i+=4)if(a[i]>100)count++;return count>100;}),scope);
   await page.screenshot({path:path.join(directory,(mobile?'touch':'pc')+'-'+viewport.width+'x'+viewport.height+'-'+name+'.png')});
   const data=await page.locator(scope).evaluate(root=>{const r=root.getBoundingClientRect(),buttons=[...root.querySelectorAll('.compact-action,[data-compact-info],[data-compact-select],[data-sam-more],.compact-pager button,.journal-sam button,.journal-sam .journal-input,.pet-buyback-actions button')].filter(b=>b.getClientRects().length).map(b=>{const q=b.getBoundingClientRect(),card=(b.closest('.compact-selection-panel,.pet-buyback-detail')||(b.matches('[data-compact-select]')?b.closest('.compact-product-grid'):null))?.getBoundingClientRect();return {action:b.getAttribute('data-compact-action-label')||b.textContent,x:q.x,y:q.y,w:q.width,h:q.height,insideCard:!card||(q.top>=card.top-1&&q.bottom<=card.bottom+1)};});const bodies=[...root.querySelectorAll('.compact-panel,.inventory-content,.inventory-category-content,#inventoryCategories,.pet-content,.compact-catalog,.journal-workbench,.journal-products,.journal-checkout,.pet-buyback-detail > div')].filter(n=>n.getClientRects().length).map(n=>({name:n.id||n.className,scroll:n.scrollHeight-n.clientHeight}));return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},scroll:root.scrollHeight-root.clientHeight,bodies,buttons};});
   const corners=await page.locator(scope).evaluate(root=>{const row=[...root.querySelectorAll('[data-compact-select]')].find(n=>n.getClientRects().length),talk=root.querySelector('.compact-scene-dialogue');return {frame:parseFloat(getComputedStyle(root).borderTopLeftRadius),row:row?parseFloat(getComputedStyle(row).borderTopLeftRadius):null,talk:talk?parseFloat(getComputedStyle(talk).borderTopLeftRadius):null};});
   if(scope!=='#store')assert.ok(corners.frame>=12,'soft window corners '+name);if(corners.row!=null)assert.ok(corners.row>=6,'soft product corners '+name);if(corners.talk!=null)assert.ok(corners.talk>=8,'soft dialogue corners '+name);
   layouts.push({name,scope,...data,corners});console.log('V232_UI_SCREEN '+name+' '+JSON.stringify({...data,corners}));
   return data;
  }
  await page.goto(url,{waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);if(await page.locator('#lakeIntroSkip').isVisible())await plain('#lakeIntroSkip');
  await plain('#menu');await plain('[data-field-menu-target="items"]');await shot('bag-food-initial','#inventory');const before=await snapshot();
  for(const id of ['food','ingredients','dogTreats','dogToys','parts','collection','offerings']){await plain('[data-inventory-category="'+id+'"]');assert.deepEqual(await snapshot(),before);}
  await plain('[data-inventory-category="food"]');await shot('bag-food','#inventory');
  const tomato=await revealProduct(page,'#inventory [data-use-item="tomato"]',mobile);await tomato.locator('xpath=ancestor::article[contains(@class,"compact-product")][1]').locator('[data-compact-info]')[mobile?'tap':'click']();
  assert.deepEqual(await snapshot(),before);assert.equal(await page.locator('.compact-sheet').count(),1);await page.screenshot({path:path.join(directory,(mobile?'touch':'pc')+'-'+viewport.width+'x'+viewport.height+'-item-detail.png')});
  if(!mobile){await page.keyboard.press('Shift+Tab');assert.equal(await page.evaluate(()=>!!document.activeElement.closest('.compact-sheet')),true);await page.keyboard.press('Escape');}else await plain('[data-compact-sheet-close]');
  assert.equal(await page.locator('.compact-sheet').count(),0);assert.deepEqual(await snapshot(),before);await press('#inventory [data-use-item="tomato"]');assert.equal(await page.evaluate(()=>s.items.tomato),1);assert.equal(await page.evaluate(()=>s.hp),52);
  await plain('[data-inventory-tab="equipment"]');await shot('bag-equipment','#inventory');await plain('[data-inventory-tab="tackle"]');await plain('[data-compact-group="rod"]');await press('#inventory [data-pick-rod="starGazer"]');await shot('bag-rods','#inventory');
  await plain('[data-compact-group="copies"]');const copies=await page.evaluate(()=>s.rodCopies.starGazer);await press('#inventory [data-rod-duplicate="upgrade"]');assert.equal(await page.evaluate(()=>s.rodCopies.starGazer),copies-1);assert.equal(await page.evaluate(()=>s.rodLevels.starGazer),1);
  await plain('[data-compact-group="fight"]');await press('#inventory [data-fight-mode="nushi"]');assert.equal(await page.evaluate(()=>s.fightMode),'nushi');assert.equal(await page.locator('#inventory [data-fight-mode="nushi"]').getAttribute('data-compact-action-label'),'選択中');const modes=await page.locator('#inventory [data-fight-mode]').evaluateAll(els=>els.map(n=>({pressed:n.getAttribute('aria-pressed'),color:getComputedStyle(n).background})));assert.notEqual(modes.find(n=>n.pressed==='true').color,modes.find(n=>n.pressed==='false').color);assert.match(await page.locator('#inventory [data-fight-mode="gauge"]').innerText(),/テンション方式/);assert.match(await page.locator('#inventory [data-fight-mode="nushi"]').innerText(),/クラシック方式/);await shot('bag-fight','#inventory');await plain('#inventory [data-close]');
  await page.evaluate(()=>{renderSamShop();open('store');});
  const shop = page.locator('#store .journal-sam');
  const key = (type,id) => '#store [data-journal-'+type+'="'+id+'"]';
  const pick = (type,id) => plain(key(type,id));
  const buy = () => plain('#store [data-journal-buy]');
  const baitBefore=await snapshot();
  await shot('sam-bait','#store');
  const seenBait=new Set();
  do {
    const available=await shop.locator('[data-journal-item]').evaluateAll(rows=>rows.map(row=>{
      const box=row.getBoundingClientRect(), grid=row.parentElement.getBoundingClientRect();
      const labels=[...row.querySelectorAll('.journal-product-words > *')];
      return {id:row.dataset.journalItem, width:box.width, height:box.height,
        inside:box.top>=grid.top-1 && box.bottom<=grid.bottom+1,
        readable:labels.every(n=>parseFloat(getComputedStyle(n).fontSize)>=12 && n.scrollWidth<=n.clientWidth+1)};
    }));
    assert.ok(available.length>0 && available.length<=6);
    for(const row of available) {
      assert.ok(!seenBait.has(row.id));seenBait.add(row.id);
      assert.ok(row.width>=44 && row.height>=44 && row.inside && row.readable,'visible labelled bait '+row.id);
    }
    const next=shop.locator('[data-journal-page="1"]');
    if(!await next.isVisible() || await next.isDisabled())break;
    await pick('page','1');
    assert.deepEqual(await snapshot(),baitBefore);
  }while(true);
  assert.deepEqual([...seenBait].sort(),['worm','river','paste','corn','shrimp','liveMinnow'].sort());
  await pick('item','liveMinnow');assert.deepEqual(await snapshot(),baitBefore);
  assert.match(await shop.locator('.journal-detail').innerText(),/活き小魚/);
  const sceneAligned=await page.locator('#store .shop-interior').evaluate(scene=>{
    const base=scene.querySelector('#shopPixels').getBoundingClientRect();
    const layers=[...scene.querySelectorAll('canvas[data-for="shopPixels"],.shop-actors')];
    return layers.length>=2 && layers.every(n=>{const r=n.getBoundingClientRect();return ['x','y','width','height'].every(k=>Math.abs(r[k]-base[k])<1);});
  });
  assert.ok(sceneAligned,'shop character layers remain registered to the original scenery');
  await shot('sam-selected-bait','#store');
  await page.setViewportSize(viewport.height>500?{width:820,height:366}:{width:1280,height:720});
  assert.equal(await shop.locator('[data-journal-item="liveMinnow"]').getAttribute('aria-pressed'),'true');
  assert.ok(await shop.locator('[data-journal-buy]').isVisible());assert.deepEqual(await snapshot(),baitBefore);
  await page.setViewportSize(viewport);
  for(const [category,groups] of Object.entries({tackle:['rods','hooks','lures'],wear:['hands','feet'],dog:['dogTreats','dogToys']})){
    await pick('category',category);
    for(const group of groups){await pick('group',group);assert.equal(await shop.locator('[data-journal-group="'+group+'"]').getAttribute('aria-pressed'),'true');}
    assert.deepEqual(await snapshot(),baitBefore);
  }
  await pick('category','bait');await pick('item','worm');
  await shot('sam-selected-worm','#store');assert.match(await shop.locator('.journal-detail').innerText(),/ミミズ/);
  for(const count of [1,5,10,50]){
    await pick('preset',String(count));const money=await page.evaluate(()=>s.money),worms=await page.evaluate(()=>s.baits.worm);
    assert.equal(await shop.locator('[data-journal-quantity]').inputValue(),String(count));
    assert.match(await shop.locator('.journal-pack').innerText(),new RegExp(count+'セット.*'+3*count+'個'));
    if(count===10)await shot('sam-bulk10','#store');
    await buy();assert.equal(await page.evaluate(()=>s.money),money-120*count);
    assert.equal(await page.evaluate(()=>s.baits.worm),worms+3*count);assert.equal(await shop.locator('[data-journal-quantity]').inputValue(),String(count));
  }
  const paidSave=await snapshot();await page.evaluate(()=>{s.money=0;renderSamShop();});
  assert.ok(await shop.locator('[data-journal-buy]').isDisabled());assert.match(await shop.locator('.journal-total').innerText(),/6,000円/);
  await page.evaluate(money=>{s.money=money;renderSamShop();},paidSave.money);
  await pick('category','tackle');await pick('group','lures');await shot('sam-lure','#store');
  await pick('group','rods');await shot('sam-rods','#store');await pick('item','youngBamboo');await buy();
  assert.equal(await page.evaluate(()=>s.ownedRods.includes('youngBamboo')),true);
  await pick('category','dog');await pick('group','dogToys');await pick('item','rubberBall');await shot('sam-toys','#store');await buy();
  const paid=await snapshot();assert.ok(await shop.locator('[data-journal-buy]').isDisabled());
  await page.evaluate(()=>buySamDogGood('rubberBall'));assert.deepEqual(await snapshot(),paid);await plain('#store [data-close]');
  await page.evaluate(()=>openLocationInterior('yaoya'));await shot('yaoya-food','#locationInterior');await plain('[data-location-count="10"]');const vegetables=await snapshot();await press('[data-buy-location-item="tomato"]');assert.equal(await page.evaluate(()=>s.items.tomato),vegetables.items.tomato+10);assert.equal(await page.evaluate(()=>s.money),vegetables.money-800);
  await plain('[data-location-category="offerings"]');await shot('yaoya-offerings','#locationInterior');await plain('#locationInterior [data-close]');await page.evaluate(()=>openLocationInterior('diner'));await plain('[data-location-category="recipes"]');await shot('diner-recipes','#locationInterior');const kitchen=await snapshot();await press('#locationInterior [data-cook-recipe="bigFishPlate"]');assert.equal(await page.evaluate(()=>s.cookingIngredients.fishFillet),kitchen.ingredients.fishFillet-1);assert.equal(await page.evaluate(()=>s.items.wildGreens),kitchen.items.wildGreens-1);
  await plain('[data-location-category="meals"]');await shot('diner-meals','#locationInterior');await press('#locationInterior [data-eat-prepared-meal="bigFishPlate"]');await plain('#locationInterior [data-close]');
  await page.evaluate(()=>openVehicleShop());await shot('boat-shop','#vehicleShop');const boatMoney=await page.evaluate(()=>s.money);await press('[data-buy-vehicle="tarai"]');assert.equal(await page.evaluate(()=>s.money),boatMoney-600);assert.equal(await page.evaluate(()=>s.equipment.vehicle),'tarai');const ownBoat=await snapshot();await press('[data-buy-vehicle="tarai"]');assert.equal(await page.evaluate(()=>s.money),ownBoat.money);await shot('boat-owned','#vehicleShop');await plain('#vehicleShop [data-close]');
  await page.evaluate(()=>petUi.open('shop'));await shot('asual-fish','#petLifeModal');await plain('[data-pet-tab="supplies"]');await shot('asual-supplies','#petLifeModal');const petMoney=await page.evaluate(()=>s.money),food=await page.evaluate(()=>s.petLife.food);await press('[data-pet-action="food-1"]');assert.equal(await page.evaluate(()=>s.money),petMoney-100);assert.equal(await page.evaluate(()=>s.petLife.food),food+10);
  await plain('[data-pet-tab="buyback"]');await shot('asual-tanks','#petLifeModal');await press('[data-pet-buyback-tank="1"]');await shot('asual-specimens','#petLifeModal');await press('[data-pet-buyback="pet-28"]');await shot('asual-confirm','#petLifeModal');const sale=await snapshot();await plain('[data-pet-action="buyback-cancel"]');assert.deepEqual(await snapshot(),sale);await plain('[data-pet-action="close"]');
  const saved=await snapshot();await page.reload({waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);assert.deepEqual(await snapshot(),saved);
  for(const l of layouts){assert.ok(l.rect.y>=0&&l.rect.y+l.rect.h<=viewport.height+1,'frame inside screen '+l.name);assert.ok(l.scroll<=1,'whole frame scroll '+l.name+' '+l.scroll);for(const b of l.bodies)assert.ok(b.scroll<=1,'body scroll '+l.name+' '+JSON.stringify(b));for(const b of l.buttons){assert.ok(b.h>=44&&b.w>=44,'44px action '+l.name+' '+JSON.stringify(b));assert.ok(b.x>=0&&b.x+b.w<=viewport.width+1&&b.y>=0&&b.y+b.h<=viewport.height+1&&b.insideCard,'action visible '+l.name+' '+JSON.stringify(b));}}
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);console.log('V232_SHOPS_UI_PASS '+JSON.stringify({mobile,viewport,dpr:options.dpr||1,screens:layouts.length,readOnly:true,carefulPayments:true,saved:true,errors,failed}));
 }finally{await context.close();await browser.close();}
};
