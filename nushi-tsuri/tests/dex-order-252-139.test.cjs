const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

const rows = w => Array.from(w.document.querySelectorAll('#book [data-fishdex-id]'));
const ids = (w,n=3) => rows(w).slice(0,n).map(b=>b.dataset.fishdexId);
const badges = w => rows(w).filter(b=>b.querySelector('.dex-new')).map(b=>b.dataset.fishdexId);
function sort(w,key) {
  const select = w.document.querySelector('#fishdexSort');
  select.value = key;
  select.dispatchEvent(new w.Event('change',{bubbles:true}));
}
function land(w,id) {
  w.eval('cast(fishingSpots[0]);beginFishing();pick=()=>fish.find(row=>row.id==='+JSON.stringify(id)+');'+
    'battle.cast=72;launchSurfaceCast();settleSurfaceCast();clearInterval(timer);caught()');
  w.document.querySelector('#catchClose').click();
  w.document.querySelector('#cancelCastPreparation').click();
}

test('first discovery stays put on repeat catches, with fixed numbers and per-save NEW markers',()=>{
  let a = boot({...seed(),caught:{}});
  try {
    let w=a.window;
    for(const id of ['mahaze','sayori','bora','mahaze']) land(w,id);
    w.open('record');
    assert.equal(w.document.querySelector('#fishdexSort').value,'first');
    assert.deepEqual(ids(w,4),['bora','sayori','mahaze','moroko']);
    assert.deepEqual(badges(w),ids(w));
    assert.match(rows(w)[2].textContent,/043.*マハゼ/);
    assert.match(rows(w)[3].textContent,/未発見/);
    rows(w)[1].click();
    assert.deepEqual(badges(w),['bora','mahaze']);
    sort(w,'number');
    assert.deepEqual(ids(w),['moroko','funa','koi']);
    assert.equal(ids(w,43)[42],'mahaze');
    sort(w,'kana');
    assert.deepEqual(ids(w),['sayori','bora','mahaze']);
    for(const key of ['count','last']){
      sort(w,key);
      assert.deepEqual(ids(w),['mahaze','bora','sayori']);
      assert.match(rows(w)[0].textContent,/043.*マハゼ/);
    }
    w.close();
    const saved=JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(a.errors,[]);
    a.dispose();
    a=boot(saved);
    w=a.window;
    w.open('record');
    assert.equal(w.document.querySelector('#fishdexSort').value,'last');
    assert.deepEqual(badges(w),['bora']);
    w.close();
    land(w,'sayori');
    w.open('record');
    assert.deepEqual(ids(w),['sayori','mahaze','bora']);
    assert.deepEqual(badges(w),['bora']);
    sort(w,'first');
    assert.deepEqual(ids(w),['bora','sayori','mahaze']);
    assert.deepEqual(a.errors,[]);
  } finally {a.dispose();}
});

test('older adventures use existing dates, then number, and get no retroactive badges',()=>{
  const a=boot({...seed(),caught:{mahaze:2,bora:1,sayori:1,hoshikagami:1,shiokakure:1}});
  const w=a.window;
  try {
    w.open('record');
    sort(w,'number');
    const counts=read(w,'s.caught');
    const numbers=ids(w,106).filter(id=>counts[id]);
    sort(w,'first');
    assert.deepEqual(ids(w,5),numbers);
    assert.deepEqual(badges(w),[]);
    sort(w,'kana');
    assert.deepEqual(ids(w,5),['sayori','shiokakure','hoshikagami','bora','mahaze']);
    assert.deepEqual(badges(w),[]);
    assert.deepEqual(a.errors,[]);
  } finally {a.dispose();}
});

test('loading pre-sort catch records uses separate first and latest timestamps',()=>{
  const original=boot({...seed(),caught:{bora:1}});
  let saved;
  try {
    for(const id of ['mahaze','sayori','mahaze']) land(original.window,id);
    saved=JSON.parse(original.window.localStorage.getItem(saveKey));
    delete saved.fishdexHistory;
    assert.deepEqual(original.errors,[]);
  } finally {original.dispose();}
  const a=boot(saved);
  const w=a.window;
  try {
    w.open('record');
    assert.deepEqual(ids(w),['sayori','mahaze','bora']);
    sort(w,'last');
    assert.deepEqual(ids(w),['mahaze','sayori','bora']);
    assert.deepEqual(badges(w),[]);
    assert.deepEqual(a.errors,[]);
  } finally {a.dispose();}
});
