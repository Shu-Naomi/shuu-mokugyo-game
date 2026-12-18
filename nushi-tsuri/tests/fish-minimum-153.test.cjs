'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot,seed,read,saveKey} = require('./game-harness.cjs');
const id = 'kawayoshinobori';
const fresh = () => ({...seed(),hp:100,soundEnabled:false,caught:{},sizeRecords:{}});

// Land a measured fish through the actual catch path (price, crowns and
// memories included). The sizes reproduce the first two catches in the review.
function land(w, size) {
  w.eval(`hideCatchCard();
    battle={phase:'landing',f:fish.find(f=>f.id==="kawayoshinobori"),spot:"lake-shallow",
      waterZone:"lake",castLocale:"lake",rod:"bamboo",bait:"worm",hook:"small",method:"bait",fightMode:"gauge"};
    {
      const tier=fishSizeTierAt(battle.f.id,${size});
      battle.specimen={fishId:battle.f.id,hundredths:${size},tierId:tier.id,tierLabel:tier.label,
        cm:${size}/100,cmText:(${size}/100).toFixed(2),price:160};
    }
    caught();save()`);
  return w.document.querySelector('#catchDetail').textContent;
}

function records(w) {
  w.eval('hideCatchCard();fishdexSelectedId="kawayoshinobori";open("record")');
  return w.document.querySelector('#fishdexReading');
}

test('a smaller landing keeps the first, maximum and tiny crown independent and survives reloading', () => {
  const app=boot(fresh()), w=app.window;
  try {
    assert.doesNotMatch(land(w,327),/最小記録/);
    assert.equal(read(w,'s.minSizeRecords.kawayoshinobori.hundredths'),327);
    assert.match(land(w,132),/最小記録.*極小金冠/);
    assert.doesNotMatch(land(w,132),/最小記録|極小金冠/);
    assert.doesNotMatch(land(w,220),/最小記録|最大記録/);
    const saved=JSON.parse(w.localStorage.getItem(saveKey));
    assert.equal(saved.sizeRecords[id].hundredths,327);
    assert.equal(saved.minSizeRecords[id].hundredths,132);
    assert.equal(saved.catchMemories[id].first.hundredths,327);
    assert.equal(saved.catchMemories[id].best.hundredths,327);
    const again=boot(saved);
    try {
      const pane=records(again.window);
      assert.match(pane.querySelector('.fishdex-counts').textContent,/釣果 4匹.*最小 1\.32cm.*最大 3\.27cm/);
      assert.match(pane.querySelector('.fishdex-crown.earned').textContent,/最小 1\.32cm（極小）/);
      assert.match(pane.querySelectorAll('.fishdex-crown')[1].textContent,/最大 3\.27cm（普通）/);
      assert.match(land(again.window,345),/最大記録/);
      assert.equal(read(again.window,'s.sizeRecords.kawayoshinobori.hundredths'),345);
      assert.equal(read(again.window,'s.minSizeRecords.kawayoshinobori.hundredths'),132);
      assert.deepEqual(again.errors,[]);
    } finally {again.dispose();}
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('legacy saves recover measured lengths only, even if a crown was earned without a retained size', () => {
  const initial={...fresh(),caught:{[id]:3,funa:1,nijimasu:4},
    sizeRecords:{[id]:{hundredths:327},funa:{hundredths:2180},nijimasu:{hundredths:3500}},
    fishCrowns:{[id]:{tiny:true}},
    minSizeRecords:{[id]:{hundredths:10000},funa:{hundredths:0},moroko:{hundredths:512}},
    fishCatchRecords:{nijimasu:{last:{rodId:'bamboo',baitId:'worm',gameMinutes:400,hundredths:3100}}}};
  const app=boot(initial),w=app.window;
  try {
    const recovered=read(w,'s.minSizeRecords');
    assert.equal(recovered.funa.hundredths,2180);
    assert.equal(recovered.nijimasu.hundredths,3100);
    assert.equal(recovered.nijimasu.partial,true);
    assert.equal(recovered.moroko,undefined);
    assert.equal(recovered[id],undefined);
    const crown=records(w).querySelector('.fishdex-crown.earned');
    assert.match(crown.textContent,/極小金冠.*最小 未記録.*獲得済み/s);
    assert.doesNotMatch(crown.textContent,/cm/);
    assert.doesNotMatch(land(w,170),/最小記録|極小金冠/);
    assert.deepEqual(read(w,'s.minSizeRecords.kawayoshinobori'),{hundredths:170,partial:true});
    assert.match(records(w).textContent,/最小は長さの記録が残っている釣果で比較/);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('pre-update first and last catch preserve a known minimum without assuming a crown boundary', () => {
  const app=boot(fresh()), w=app.window;
  try {
    land(w,132);land(w,327);
    const old=JSON.parse(w.localStorage.getItem(saveKey));
    delete old.minSizeRecords;
    const again=boot(old);
    try {
      assert.deepEqual(read(again.window,'s.minSizeRecords.kawayoshinobori'),{hundredths:132,partial:false});
      assert.deepEqual(again.errors,[]);
    } finally {again.dispose();}
  } finally {app.dispose();}
});

test('all fish keep measured bounds and lessons do not set a size record', () => {
  const app=boot(fresh()),w=app.window;
  try {
    w.eval('openPracticePond();beginFishing();battle.f=fish.find(f=>f.id==="funa");battle.specimen=rollFishSpecimen(battle.f);caught()');
    assert.deepEqual(read(w,'s.minSizeRecords'),{});
    assert.deepEqual(read(w,`fish.filter(f=>{
      const state={caught:{[f.id]:1}},tiers=fishSizeProfiles[f.id];
      const min=tiers[0].minHundredths,max=tiers.at(-1).maxHundredths;
      for(const n of [max,min,max])
        updateFishSizeRecord(state,{fishId:f.id,hundredths:n,tierId:fishSizeTierAt(f.id,n).id});
      return state.sizeRecords[f.id].hundredths!==max || state.minSizeRecords[f.id].hundredths!==min;
    }).map(f=>f.id)`),[]);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
