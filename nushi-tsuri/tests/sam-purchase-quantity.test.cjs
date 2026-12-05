const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');

function counter(saved = {}) {
  const app=boot({...seed(),money:100000,baits:{corn:92,river:7},...saved});
  const w=app.window;
  w.eval('renderSamShop();open("store")');
  const find=q=>w.document.querySelector('#store '+q);
  const click=q=>{const el=find(q);assert.ok(el,q);el.click();};
  const pick=id=>click('[data-journal-item="'+id+'"]');
  const set=value=>{
    const box=find('[data-journal-quantity]');
    box.value=String(value);box.dispatchEvent(new w.Event('input',{bubbles:true}));
  };
  return {app,w,find,click,pick,set};
}

test('the shelf previews price, exact pack units and both balances before any purchase',()=>{
  const {app,w,find,pick,set}=counter();
  try {
    for(const [id,name,size,price,stock] of [['corn','トウモロコシ',3,260,92],['river','川虫',2,180,7]]){
      pick(id);
      assert.equal(find('.journal-detail h3').textContent,name);
      for(const count of [1,5,10,20,50,100]){
        set(count);
        assert.match(find('.journal-pack').textContent,new RegExp(count+'セット → '+size*count+'個'));
        assert.equal(find('.journal-total strong').textContent,(price*count).toLocaleString('ja-JP')+'円');
        assert.equal(find('.journal-stock b').textContent,stock+' → '+(stock+size*count)+'個');
        assert.equal(find('.journal-balance b').textContent,(100000-price*count).toLocaleString('ja-JP')+'円');
      }
    }
    assert.equal(read(w,'s.money'),100000);assert.equal(read(w,'s.baits.corn'),92);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('buying 20 sets of corn charges once, preserves the selected amount, and persists 60 units',()=>{
  const {app,w,find,click,pick,set}=counter({money:15000});
  let saved;
  try {
    pick('corn');set(20);
    const confirm=find('[data-journal-buy]');
    confirm.click();confirm.click();
    assert.equal(read(w,'s.money'),9800);assert.equal(read(w,'s.baits.corn'),152);
    assert.equal(find('[data-journal-quantity]').value,'20');
    assert.equal(find('[data-journal-item="corn"]').getAttribute('aria-pressed'),'true');
    assert.match(find('.journal-notice').textContent,/60個.*5,200円/);
    assert.equal(find('.compact-sheet'),null);
    click('[data-journal-category="tackle"]');click('[data-journal-category="bait"]');
    assert.equal(find('[data-journal-quantity]').value,'20');
    assert.match(find('[data-journal-item="corn"] small').textContent,/152個/);
    saved=JSON.parse(w.localStorage.getItem(saveKey));
    w.close();w.eval('renderSamShop();open("store")');
    assert.equal(find('[data-journal-item="corn"]').getAttribute('aria-pressed'),'true');
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
  const again=boot(saved);try {
    assert.equal(read(again.window,'s.money'),9800);assert.equal(read(again.window,'s.baits.corn'),152);
    assert.deepEqual(again.errors,[]);
  } finally {again.dispose();}
});

test('invalid quantities, insufficient funds and a click on a closed counter cannot debit the save',()=>{
  const {app,w,find,click,pick,set}=counter({money:1000});
  try {
    pick('corn');
    for(const invalid of ['',0,-2,101,1.5]){
      set(invalid);
      assert.equal(find('[data-journal-buy]').disabled,true);
      assert.equal(find('[data-journal-quantity]').getAttribute('aria-invalid'),'true');
      click('[data-journal-buy]');
    }
    click('[data-journal-preset="10"]');
    assert.equal(find('[data-journal-buy]').disabled,true);
    assert.match(find('.journal-balance').textContent,/不足額1,600円/);
    click('[data-journal-preset="1"]');
    w.close();click('[data-journal-buy]');
    assert.equal(read(w,'s.money'),1000);assert.equal(read(w,'s.baits.corn'),92);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('rare rods confirm inline, retain their page after purchase, and owned gear cannot be bought twice',()=>{
  const {app,w,find,click,pick}=counter({money:130000});
  try {
    click('[data-journal-category="tackle"]');click('[data-journal-page="1"]');
    const rod=find('[data-journal-item]').dataset.journalItem;
    pick(rod);
    const price=read(w,'rodData['+JSON.stringify(rod)+'].price');
    assert.ok(price>=50000);
    click('[data-journal-buy]');
    assert.equal(read(w,'s.money'),130000);
    assert.equal(find('[data-journal-cancel]').hidden,false);
    click('[data-journal-cancel]');
    assert.equal(read(w,'s.money'),130000);
    click('[data-journal-buy]');click('[data-journal-buy]');click('[data-journal-buy]');
    assert.equal(read(w,'s.money'),130000-price);
    assert.equal(read(w,'s.selectedRod'),rod);
    assert.match(find('.journal-pager').textContent,/2 \/ 2/);
    assert.equal(find('[data-journal-item="'+rod+'"]').getAttribute('aria-pressed'),'true');
    assert.match(find('[data-journal-item="'+rod+'"] small').textContent,/装備中/);
    assert.equal(find('[data-journal-buy]').disabled,true);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('stackable dog treats and lures support batch purchase and unique toys remain single items',()=>{
  const {app,w,find,click,pick}=counter({money:50000,dogTreats:{},lures:{}});
  try {
    click('[data-journal-category="dog"]');pick('samBiscuit');
    click('[data-journal-preset="10"]');click('[data-journal-buy]');
    assert.equal(read(w,'s.dogTreats.samBiscuit'),10);assert.equal(read(w,'s.money'),47000);
    click('[data-journal-group="dogToys"]');pick('tugRope');
    assert.equal(find('.journal-quantity').hidden,true);
    click('[data-journal-buy]');click('[data-journal-buy]');
    assert.ok(read(w,'s.ownedDogToys').includes('tugRope'));assert.equal(read(w,'s.money'),44800);
    click('[data-journal-category="tackle"]');click('[data-journal-group="lures"]');pick('softWorm');
    click('[data-journal-preset="5"]');click('[data-journal-buy]');
    assert.equal(read(w,'s.lures.softWorm'),5);assert.equal(read(w,'s.money'),42400);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('item bookmarks survive reload and an empty filtered shelf can always return to all items',()=>{
  const {app,w,find,click,pick}=counter();
  let saved;
  try {
    const initial=w.localStorage.getItem(saveKey);
    assert.equal(read(w,'s.journalItemFavorites ?? null'),null);
    click('[data-journal-filter]');
    assert.ok(find('.journal-empty'));
    assert.equal(find('.journal-checkout').hidden,true);
    click('[data-journal-filter]');pick('corn');
    assert.equal(w.localStorage.getItem(saveKey),initial);
    click('[data-journal-mark]');
    assert.equal(find('[data-journal-mark]').getAttribute('aria-pressed'),'true');
    assert.equal(find('[data-journal-item="corn"] .journal-shelf-mark').getAttribute('aria-label'),'お気に入り');
    assert.deepEqual(read(w,'s.journalItemFavorites'),['bait:corn']);
    saved=JSON.parse(w.localStorage.getItem(saveKey));
    click('[data-journal-filter]');
    assert.equal(w.document.querySelectorAll('#store [data-journal-item]').length,1);
    click('[data-journal-mark]');assert.ok(find('.journal-empty'));
    click('[data-journal-filter]');
    assert.equal(w.document.querySelectorAll('#store [data-journal-item]').length,6);
    assert.equal(read(w,'s.money'),100000);assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
  const next=counter(saved);
  try {
    next.pick('corn');
    assert.equal(next.find('[data-journal-mark]').getAttribute('aria-pressed'),'true');
    assert.ok(next.w.ShuJournalShop.isFavorite(next.w.eval('s'),'bait','corn'));
    assert.deepEqual(next.app.errors,[]);
  } finally {next.app.dispose();}
});

test('a storage failure leaves the bookmark in the active slot and the next successful save includes it',()=>{
  const {app,w,click,pick}=counter();
  try {
    pick('river');
    const original=w.Storage.prototype.setItem;
    w.Storage.prototype.setItem=function(){ throw Error('storage unavailable'); };
    try{click('[data-journal-mark]');}finally{w.Storage.prototype.setItem=original;}
    assert.equal(w.document.querySelector('#saveStatus').hidden,false);
    assert.deepEqual(read(w,'s.journalItemFavorites'),['bait:river']);
    assert.equal(read(w,'save()'),true);
    assert.deepEqual(JSON.parse(w.localStorage.getItem(saveKey)).journalItemFavorites,['bait:river']);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('a slow reentrant checkout is charged once and accepts an intentional new purchase after cooldown',()=>{
  const {app,w,find,pick,set}=counter({money:20000});
  try {
    pick('corn');set(20);
    let clock=10000, nested=false;
    const timers=[], schedule=w.setTimeout.bind(w);
    w.Date.now=()=>clock;
    w.setTimeout=(callback,delay,...args)=>{
      if(delay===450){timers.push(()=>callback(...args));return -1;}
      return schedule(callback,delay,...args);
    };
    const originalRender=w.renderSamShop;
    w.renderSamShop=()=>{
      clock+=1500;
      originalRender();
      if(!nested){
        nested=true;
        // Dispatch a queued activation during the transaction's own redraw.
        find('[data-journal-buy]').dispatchEvent(new w.MouseEvent('click',{bubbles:true}));
      }
    };
    const buy=find('[data-journal-buy]');
    buy.click();buy.click();
    assert.equal(nested,true);
    assert.equal(read(w,'s.money'),14800);assert.equal(read(w,'s.baits.corn'),152);
    assert.equal(buy.disabled,true);
    clock+=450;
    assert.ok(timers.length>0);
    timers.splice(0).forEach(callback=>callback());
    assert.equal(buy.disabled,false);
    buy.click();
    assert.equal(read(w,'s.money'),9600);assert.equal(read(w,'s.baits.corn'),212);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
