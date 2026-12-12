'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot, seed, read } = require('./game-harness.cjs');

function run(scenario) {
  const app = boot({...seed(),soundEnabled:false});
  try {
    const w = app.window;
    w.shuFxLevel = () => 2;
    const result = () => w.document.querySelector('.catch-measure');
    function catchAt(n, mutation=false) {
      w.eval(`hideCatchCard();cast();beginFishing();battle.f=fish.find(f=>f.id==='oomejirozame');
        battle.specimen=rollFishSpecimen(battle.f,()=>${n});`);
      if (mutation) w.eval('battle.specimen.mutation={checked:true,kind:"orange",ruleVersion:1}');
      w.caught();
      w.caught(); // A second completion callback is a no-op.
      return result();
    }
    scenario({w, result, catchAt});
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
}

test('a record beats a prior length, never a tie; the award uses the actual catch and can be skipped',()=>{
  run(({w, result, catchAt})=>{
    const first = catchAt(.63,true);
    assert.match(first.textContent,/図鑑に登録/);
    assert.match(first.textContent,/変異初記録/);
    assert.doesNotMatch(first.textContent,/自己新記録|連続成功/);
    const firstSize = read(w,'s.sizeRecords.oomejirozame.hundredths');
    const second = catchAt(.999,true);
    assert.equal(second.querySelector('b').textContent,(firstSize/100).toFixed(2));
    assert.match(second.textContent,/自己新記録.*巨大金冠.*突然変異.*2連続成功/);
    const before = read(w,'[s.money,s.caught,s.sizeRecords,s.fishCatchRecords,s.gameMinutes]');
    w.document.querySelector('#catchCard').dispatchEvent(new w.Event('pointerdown'));
    assert.equal(second.querySelector('b').textContent,(before[2].oomejirozame.hundredths/100).toFixed(2));
    assert.equal(second.querySelector('.award').style.visibility,'');
    assert.deepEqual(read(w,'[s.money,s.caught,s.sizeRecords,s.fishCatchRecords,s.gameMinutes]'),before);
    w.document.querySelector('#catchClose').click();
    assert.equal(result(),null);
    const tie = catchAt(.999);
    assert.match(tie.textContent,/3連続成功/);
    assert.doesNotMatch(tie.textContent,/自己新記録|巨大金冠|変異/);
  });
});

test('practice and cancelling before a cast keep the streak; a missed cast ends it; off and reduced motion are respected',()=>{
  run(({w, catchAt, result})=>{
    const fx=w.ShuCatchReward;
    catchAt(.71);
    fx.finish({practice:true,baitCommitted:true});
    fx.finish({baitCommitted:false});
    w.shuFxLevel = () => 1;
    assert.match(catchAt(.72).textContent,/2連続成功/);
    fx.finish({baitCommitted:true,catchRecorded:false});
    w.shuFxLevel = () => 2;
    w.matchMedia = () => ({matches:true});
    const next = catchAt(.73);
    assert.doesNotMatch(next.textContent,/連続成功/);
    assert.equal(next.querySelector('b').textContent,(read(w,'s.sizeRecords.oomejirozame.hundredths')/100).toFixed(2));
    w.shuFxLevel = () => 0;
    catchAt(.74);
    assert.equal(result(),null);
    assert.equal(read(w,'s.caught.oomejirozame'),4);
  });
});
