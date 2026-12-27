const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {seed,saveKey}=require('./game-harness.cjs');
const {pressProduct}=require('./compact-ui-helpers.cjs');
module.exports=async function categories(url,mobile=false){
 const browser=await chromium.launch({headless:true}),viewport=mobile?{width:844,height:390}:{width:1280,height:720};
 const context=await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,locale:'ja-JP'}),page=await context.newPage(),errors=[],failed=[];
 await context.addInitScript(({key,state})=>{localStorage.setItem('nushi-inugoya-options-v1',JSON.stringify({textSpeed:'instant'}));if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(state));},
  {key:saveKey,state:{...seed(),money:200000,items:{tomato:2,wildGreens:2},dogTreats:{treeNut:1},cookingIngredients:{fishFillet:2},preparedMeals:{bigFishPlate:1},soundEnabled:false}});
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400&&/item-categories\.css/.test(r.url()))failed.push(r.url());});
 const press=selector=>pressProduct(page,selector,mobile);
 const stock=()=>page.evaluate(()=>JSON.stringify({money:s.money,hp:s.hp,items:s.items,baits:s.baits,dogTreats:s.dogTreats,lures:s.lures,fish:s.caught,ingredients:s.cookingIngredients,toys:s.ownedDogToys}));
 const screenshot=async screen=>console.log('V217_CATEGORY_SCREENSHOT '+JSON.stringify({mobile,screen,base64:(await page.screenshot({type:'jpeg',quality:80})).toString('base64')}));
 async function bag(){await require('./browser-start-adventure.cjs').chooseFieldTarget(page,mobile,'items');await page.locator('#inventory.open').waitFor({state:'visible'});}
 async function selected(scope,id){
  const panels=await page.locator(`[data-${scope}-category-panel]`).evaluateAll((nodes,scope)=>nodes.filter(el=>getComputedStyle(el).display!=='none').map(el=>el.dataset[scope+'CategoryPanel']),scope);
  assert.deepEqual(panels,[id],scope+' shows only the selected kind');
 }
 try{
  await page.goto(url,{waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);await bag();const before=await stock();
  for(const category of ['food','ingredients','dogTreats','dogToys','parts','collection','offerings']){
   await press(`[data-inventory-category="${category}"]`);await selected('inventory',category);assert.equal(await stock(),before);
   const bounds=await page.locator(`[data-inventory-category="${category}"]`).boundingBox();assert.ok(bounds.height>=44,'category touch target');
  }
  assert.match(await page.locator('#inventoryCategory-collection').textContent(),/収集品はまだない/);
  assert.match(await page.locator('#inventoryCategory-dogToys').textContent(),/おもちゃはまだない/);
  if(!mobile){await page.locator('[data-inventory-category="food"]').focus();await page.keyboard.press('Enter');await selected('inventory','food');}
  await press('[data-inventory-category="food"]');
  const bagLayout=await page.locator('#inventory').evaluate(el=>{
   const r=el.getBoundingClientRect(),nav=el.querySelector('#inventoryCategories'),content=el.querySelector('.inventory-category-content'),n=nav.getBoundingClientRect(),c=content.getBoundingClientRect(),close=el.querySelector('[data-close]').getBoundingClientRect();
   return {inside:r.top>=0&&r.bottom<=innerHeight+1,horizontal:el.scrollWidth<=el.clientWidth+1,
    oneScreen:n.bottom<=r.bottom&&c.bottom<=r.bottom&&nav.scrollHeight<=nav.clientHeight+1&&content.scrollHeight<=content.clientHeight+1,
    categoriesAboveCards:n.bottom<=c.top+1,closeVisible:close.bottom<=r.bottom&&close.right<=r.right,navScroll:nav.scrollHeight-nav.clientHeight,contentScroll:content.scrollHeight-content.clientHeight};
  });assert.ok(['inside','horizontal','oneScreen','categoriesAboveCards','closeVisible'].every(key=>bagLayout[key]),'bag layout '+JSON.stringify(bagLayout));
  await press('#inventoryCategory-food [data-use-item="tomato"]');assert.equal(await page.evaluate(()=>s.items.tomato),1);assert.equal(await page.evaluate(()=>s.hp),52);await selected('inventory','food');
  await press('#inventoryCategory-food [data-eat-prepared-meal="bigFishPlate"]');assert.equal(await page.evaluate(()=>s.activeMeal.id),'bigFishPlate');await screenshot('bag-food');
  await press('[data-inventory-category="ingredients"]');await press('#inventoryCategory-ingredients .compact-product:has(.compact-original small:text-matches("欄と共用")) [data-compact-info]');assert.match(await page.locator('.compact-sheet-body').innerText(),/餌欄と共用|犬のおやつ欄と共用/);await press('[data-compact-sheet-close]');
  await press('#inventory [data-close]');await bag();await selected('inventory','ingredients');await press('#inventory [data-close]');
  // Scene setup is independent of the category UI: buy through actual buttons.
  await page.evaluate(()=>{renderSamShop();open('store');});
  const shop = page.locator('#store .journal-sam');
  const tapShop = (key,id) => shop.locator('[data-journal-'+key+'="'+id+'"]')[mobile?'tap':'click']();
  const buy = () => shop.locator('[data-journal-buy]')[mobile?'tap':'click']();
  await tapShop('category','bait');await tapShop('item','worm');await tapShop('preset','5');await buy();
  assert.equal(await page.evaluate(()=>s.baits.worm),22);
  await tapShop('category','tackle');await tapShop('group','rods');
  assert.equal(await shop.locator('[data-journal-item="worm"]').count(),0);
  await tapShop('group','lures');await tapShop('item','silverSpoon');await buy();
  assert.equal(await page.evaluate(()=>s.lures.silverSpoon),1);
  await tapShop('category','dog');await tapShop('group','dogTreats');assert.equal(await shop.locator('[data-journal-item="rubberBall"]').count(),0);
  await tapShop('item','samBiscuit');await buy();await tapShop('group','dogToys');await tapShop('item','rubberBall');await buy();
  assert.equal(await shop.locator('[data-journal-buy]').isDisabled(),true);await screenshot('sam-dog-toys');
  await tapShop('category','wear');await tapShop('group','hands');await tapShop('item','gloves');await buy();
  assert.equal(await page.evaluate(()=>s.money),196400);await press('#store [data-close]');
  await page.evaluate(()=>openLocationInterior('yaoya'));await selected('location','food');await press('[data-location-count="10"]');await press('[data-buy-location-item="tomato"]');
  await press('[data-location-category="offerings"]');await selected('location','offerings');assert.equal(await page.locator('[data-buy-location-item="tomato"]').isVisible(),false);await press('[data-buy-location-item="offeringDaikon"]');
  assert.equal(await page.evaluate(()=>s.items.offeringDaikon),10);assert.equal(await page.evaluate(()=>s.items.tomato),11);assert.equal(await page.evaluate(()=>s.money),194600);await screenshot('yaoya-offerings');
  await press('#locationInterior [data-close]');await page.evaluate(()=>openLocationInterior('diner'));
  await press('[data-location-category="recipes"]');await selected('location','recipes');await press('#locationInterior [data-cook-recipe="bigFishPlate"]');
  assert.equal(await page.evaluate(()=>s.cookingIngredients.fishFillet),1);assert.equal(await page.evaluate(()=>s.items.wildGreens),1);
  await press('[data-location-category="meals"]');await selected('location','meals');await press('#locationInterior [data-eat-prepared-meal="bigFishPlate"]');
  const saved=await stock();await page.reload({waitUntil:'load'});await require('./browser-start-adventure.cjs')(page,mobile);assert.equal(await stock(),saved);await bag();await press('[data-inventory-category="dogToys"]');assert.match(await page.locator('#inventoryCategory-dogToys').innerText(),/ゴムボール/);
  if(mobile){await page.setViewportSize({width:390,height:844});assert.equal(await page.locator('.landscape-warning').isVisible(),true);await page.setViewportSize(viewport);await selected('inventory','dogToys');}
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log('V217_ITEM_CATEGORIES_PASS '+JSON.stringify({mobile,bagCategories:9,shopCategories:6,foodAndIngredients:true,sharedStock:true,bulkPurchase:true,cooking:true,reload:true,bagLayout,errors,failed}));
 }finally{await browser.close();}
};
