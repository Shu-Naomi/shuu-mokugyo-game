const {test}=require('node:test'),assert=require('node:assert/strict'),{boot,seed,read,saveKey}=require('./game-harness.cjs');
const fixture=()=>({...seed(),money:596209,items:{tomato:2,wildGreens:3,offeringDaikon:12},cookingIngredients:{fishFillet:3},preparedMeals:{bigFishPlate:1},ownedRods:['bamboo','starGazer'],rodCopies:{starGazer:3},rodLevels:{starGazer:0}});
const click=(w,q)=>{const n=w.document.querySelector(q);assert.ok(n,q);assert.equal(n.disabled,false,q);n.click();return n;};
const snapshot=w=>read(w,'({money:s.money,time:s.gameMinutes,hp:s.hp,baits:s.baits,items:s.items,meals:s.preparedMeals,ingredients:s.cookingIngredients,toys:s.ownedDogToys,treats:s.dogTreats,rods:s.ownedRods,copies:s.rodCopies,levels:s.rodLevels,fish:s.petLife.fish,food:s.petLife.food,equipment:s.equipment,vehicles:s.ownedVehicles,caught:s.caught})');
test('bag pages and details do not consume or equip anything; Escape closes only the detail and returns focus',()=>{
 const a=boot(fixture()),w=a.window;try{Object.defineProperty(w,'innerHeight',{value:390});w.openInventory('items');click(w,'[data-inventory-category="food"]');const before=snapshot(w);
  const next=w.document.querySelector('#inventoryCategory-food [data-compact-page="next"]');assert.equal(next.disabled,false);next.click();assert.deepEqual(snapshot(w),before);click(w,'#inventoryCategory-food [data-compact-page="previous"]');
  const item=w.document.querySelector('#inventory [data-use-item="tomato"]').closest('.compact-product');const opener=item.querySelector('[data-compact-info]');opener.click();
  assert.equal(w.document.querySelectorAll('.compact-sheet').length,1);assert.deepEqual(snapshot(w),before);
  w.document.querySelector('.compact-sheet').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
  assert.equal(w.document.querySelector('.compact-sheet'),null);assert.equal(w.document.activeElement,opener);assert.ok(w.document.querySelector('#inventory.open'));assert.deepEqual(snapshot(w),before);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('a detail action invokes the existing food operation once and the consumed item survives reload',()=>{
 const a=boot(fixture()),w=a.window;let saved;try{w.openInventory('items');click(w,'[data-inventory-category="food"]');
  w.document.querySelector('[data-use-item="tomato"]').closest('.compact-product').querySelector('[data-compact-info]').click();click(w,'.compact-detail-actions button');
  assert.equal(read(w,'s.items.tomato'),1);assert.equal(read(w,'s.hp'),52);assert.equal(read(w,'s.money'),596209);assert.equal(w.document.querySelector('.compact-sheet'),null);
  saved=JSON.parse(w.localStorage.getItem(saveKey));assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}const b=boot(saved);try{assert.equal(read(b.window,'s.items.tomato'),1);assert.equal(read(b.window,'s.hp'),52);assert.deepEqual(b.errors,[]);}finally{b.dispose();}
});
test('four Sam categories expose every shelf, leave resources alone while browsing and share one checkout',()=>{
 const a=boot(fixture()),w=a.window;
 try {
  w.eval('renderSamShop();open("store")');const before=snapshot(w),buy=w.document.querySelector('[data-journal-buy]');
  assert.equal(w.document.querySelectorAll('[data-journal-category]').length,4);
  for(const [category, groups] of Object.entries({tackle:['rods','hooks','lures'],wear:['hands','feet'],dog:['dogTreats','dogToys'],bait:[]})) {
   click(w,`[data-journal-category="${category}"]`);
   for(const g of groups)click(w,`[data-journal-group="${g}"]`);
   assert.equal(w.document.querySelectorAll('.journal-tabs [aria-pressed="true"]').length,1);
   assert.deepEqual(snapshot(w),before);
  }
  click(w,'[data-journal-item="worm"]');click(w,'[data-journal-preset="10"]');assert.equal(w.document.querySelector('[data-journal-buy]'),buy);
  assert.deepEqual(snapshot(w),before);buy.click();assert.equal(read(w,'s.money'),before.money-1200);assert.equal(read(w,'s.baits.worm'),before.baits.worm+30);
  assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('Sam services keep the event and dialogue controls and return to the same counter without charging',()=>{
 const a=boot(fixture()),w=a.window;
 try {
  w.eval('renderSamShop();open("store")');const before=snapshot(w),offer=w.document.querySelector('#tournamentOffer');
  click(w,'[data-journal-services]');const services=w.document.querySelector('.journal-services');
  assert.equal(services.hidden,false);assert.ok(services.contains(offer));assert.ok(services.querySelector('#practiceOffer'));assert.ok(services.querySelector('#shopDialogue'));
  click(w,'[data-journal-services]');assert.equal(services.hidden,true);assert.equal(w.document.querySelector('#tournamentOffer'),offer);
  w.close();w.eval('renderSamShop();open("store")');assert.equal(w.document.querySelectorAll('#tournamentOffer').length,1);
  assert.deepEqual(snapshot(w),before);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('vegetable count changes preserve shared stock and purchase the exact count at the native price',()=>{
 const a=boot(fixture()),w=a.window;try{w.openLocationInterior('yaoya');const before=snapshot(w);click(w,'[data-location-count="10"]');click(w,'[data-location-category="offerings"]');click(w,'[data-location-category="food"]');assert.deepEqual(snapshot(w),before);
  click(w,'[data-buy-location-item="tomato"]');assert.equal(read(w,'s.items.tomato'),12);assert.equal(read(w,'s.money'),before.money-800);
  w.close();w.openLocationInterior('main-shrine');assert.equal(w.document.querySelector('#locationInterior').classList.contains('compact-window'),false);assert.ok(w.document.querySelector('[data-draw-fortune]'));assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('owned boat cards display equip and reuse the native free equip branch rather than charging twice',()=>{
 const a=boot(fixture()),w=a.window;try{w.openVehicleShop();click(w,'[data-buy-vehicle="tarai"]');const paid=read(w,'s.money');assert.equal(paid,595609);
  assert.equal(w.document.querySelector('[data-buy-vehicle="tarai"]').getAttribute('data-compact-action-label'),'装備中');click(w,'[data-buy-vehicle="tarai"]');assert.equal(read(w,'s.money'),paid);assert.equal(read(w,'s.equipment.vehicle'),'tarai');assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('tackle groups preserve duplicate-rod rules and cast settings while browsing remains free',()=>{
 const a=boot(fixture()),w=a.window;try{w.openInventory('tackle');const before=snapshot(w);assert.equal(w.document.querySelector('#inventory [data-pick-rod="starGazer"]').closest('.compact-product').querySelector('.compact-product-name').textContent,'星見の竿');for(const id of ['bait','hook','rod','method','fight','copies']){click(w,'[data-compact-group="'+id+'"]');assert.deepEqual(snapshot(w),before);}
  click(w,'#inventory [data-rod-duplicate="upgrade"]');assert.equal(read(w,'s.rodCopies.starGazer'),2);assert.equal(read(w,'s.rodLevels.starGazer'),1);assert.equal(read(w,'s.money'),before.money);
  click(w,'[data-compact-group="fight"]');click(w,'#inventory [data-fight-mode="nushi"]');assert.equal(read(w,'s.fightMode'),'nushi');assert.equal(w.document.querySelector('#inventory [data-fight-mode="nushi"]').getAttribute('data-compact-action-label'),'選択中');assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('selecting with a tap or arrow key shows the same inline checkout without spending or saving',()=>{
 const a=boot(fixture()),w=a.window;
 try{
  w.eval('renderSamShop();open("store")');const before=snapshot(w),saved=w.localStorage.getItem(saveKey);
  click(w,'[data-journal-item="river"]');const selected=()=>w.document.querySelector('[data-journal-item][aria-pressed="true"]');
  assert.equal(selected().dataset.journalItem,'river');selected().dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal(selected().dataset.journalItem,'paste');assert.equal(w.document.activeElement,selected());assert.match(w.document.querySelector('.journal-detail').textContent,/練りエサ/);
  assert.deepEqual(snapshot(w),before);assert.equal(w.localStorage.getItem(saveKey),saved);
  click(w,'[data-journal-item="river"]');click(w,'[data-journal-buy]');assert.equal(read(w,'s.money'),before.money-180);assert.equal(read(w,'s.baits.river'),before.baits.river+2);
  assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('two reusable lures fit on a single shelf with their explanation and checkout',()=>{
 const a=boot(fixture()),w=a.window;
 try {
  w.eval('renderSamShop();open("store")');const before=snapshot(w);click(w,'[data-journal-category="tackle"]');click(w,'[data-journal-group="lures"]');
  assert.equal(w.document.querySelectorAll('[data-journal-item]').length,2);
  assert.equal(w.document.querySelector('.journal-pager').hidden,true);
  assert.match(w.document.querySelector('.journal-detail').textContent,/銀のスプーン/);assert.match(w.document.querySelector('.journal-detail').textContent,/繰り返し/);
  assert.deepEqual(snapshot(w),before);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('Sam shows bait advice and quantities, keeps the receipt and marks a purchased rod as owned',()=>{
 const a=boot(fixture()),w=a.window;
 try{
  w.eval('renderSamShop();open("store")');const before=snapshot(w),saved=w.localStorage.getItem(saveKey);
  for(const id of ['worm','river','paste','corn','shrimp','liveMinnow']){
   click(w,`[data-journal-item="${id}"]`);assert.ok(w.document.querySelector('.journal-description').textContent.trim());
   assert.deepEqual(snapshot(w),before);assert.equal(w.localStorage.getItem(saveKey),saved);
  }
  click(w,'[data-journal-preset="10"]');assert.match(w.document.querySelector('.journal-receipt').textContent,/10セット → 20個/);
  assert.match(w.document.querySelector('.journal-total').textContent,/4,800円/);assert.deepEqual(snapshot(w),before);
  click(w,'[data-journal-buy]');assert.equal(read(w,'s.money'),before.money-4800);assert.equal(read(w,'s.baits.liveMinnow'),before.baits.liveMinnow+20);
  const notice=w.document.querySelector('.journal-notice').textContent;assert.match(notice,/活き小魚/);assert.match(notice,/20個/);
  assert.equal(w.document.querySelector('[data-journal-quantity]').value,'10');assert.equal(w.document.querySelector('[data-journal-item][aria-pressed="true"]').dataset.journalItem,'liveMinnow');
  click(w,'[data-journal-category="tackle"]');click(w,'[data-journal-item="youngBamboo"]');click(w,'[data-journal-buy]');
  assert.ok(w.document.querySelector('[data-journal-buy]').disabled);assert.match(w.document.querySelector('[data-journal-buy]').textContent,/所持/);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('Sam’s dialogue and item-specific advice can be read without changing the save',()=>{
 const a=boot(fixture()),w=a.window;
 try{
  w.eval('renderSamShop();open("store")');const before=snapshot(w),saved=w.localStorage.getItem(saveKey);
  click(w,'[data-journal-services]');assert.match(w.document.querySelector('#shopDialogue').textContent,/池|いらっしゃい/);click(w,'[data-journal-services]');
  click(w,'[data-journal-item="worm"]');assert.match(w.document.querySelector('.journal-receipt').textContent,/1セット 3個/);
  click(w,'[data-journal-category="dog"]');click(w,'[data-journal-group="dogToys"]');assert.match(w.document.querySelector('.journal-detail').textContent,/ゴムボール/);
  assert.deepEqual(snapshot(w),before);assert.equal(w.localStorage.getItem(saveKey),saved);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
test('one, five and ten sets cost the native amount and insufficient funds disable checkout',async()=>{
 const a=boot(fixture()),w=a.window;
 try{
  w.eval('renderSamShop();open("store")');click(w,'[data-journal-item="worm"]');
  for(const n of [1,5,10]){
   const buy=w.document.querySelector('[data-journal-buy]');
   // Only the cooldown is asynchronous. Parsing and painting the entire game
   // in jsdom can itself take longer than the watchdog on a busy CI runner.
   if(buy.disabled) await new Promise((resolve,reject)=>{
    const observer=new w.MutationObserver(()=>{
     if(!buy.disabled){clearTimeout(deadline);observer.disconnect();resolve();}
    });
    const deadline=setTimeout(()=>{
     observer.disconnect();reject(new Error('Checkout stayed disabled before the '+n+'-set purchase'));
    },20000);
    observer.observe(buy,{attributes:true,attributeFilter:['disabled']});
   });
   const before=snapshot(w);click(w,`[data-journal-preset="${n}"]`);assert.deepEqual(snapshot(w),before);
   click(w,'[data-journal-buy]');
   assert.equal(buy.disabled,true,'an immediate second tap must stay blocked');
   buy.click();
   assert.equal(read(w,'s.money'),before.money-120*n);assert.equal(read(w,'s.baits.worm'),before.baits.worm+3*n);
  }
  w.eval('s.money=0;renderSamShop();save()');const before=snapshot(w),saved=w.localStorage.getItem(saveKey),buy=w.document.querySelector('[data-journal-buy]');
  assert.equal(buy.disabled,true);buy.click();assert.deepEqual(snapshot(w),before);assert.equal(w.localStorage.getItem(saveKey),saved);assert.match(buy.textContent,/不足/);assert.deepEqual(a.errors,[]);
 }finally{a.dispose();}
});
