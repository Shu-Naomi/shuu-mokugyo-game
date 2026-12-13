'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed,read,saveKey}=require('./game-harness.cjs');
const key='nushi-inugoya-effects-v1';
const select=(w,group,level)=>w.document.querySelector('[data-lake-effect="'+group+'"] [data-level="'+level+'"]').click();
test('water and fishing presentation are independent device preferences, never adventure mutations',()=>{
  const app = boot(),w=app.window;
  let pref;
  try {
    const before=w.localStorage.getItem(saveKey);
    assert.ok(w.openOptions());
    assert.equal(w.shuWaterLevel(),2);
    assert.equal(w.shuFxLevel(),2);
    select(w,'water',1);
    assert.equal(w.shuFxLevel(),2);
    select(w,'reward',0);
    assert.equal(w.shuWaterLevel(),1);
    for (const [group, level] of Object.entries({water:1,reward:0,fightHint:2})) {
      const active=w.document.querySelectorAll('[data-lake-effect="'+group+'"] [aria-pressed=true]');
      assert.equal(active.length,1,group);
      assert.equal(Number(active[0].dataset.level),level,group);
    }
    w.document.querySelector('[data-text-speed=fast]').click();
    pref=w.localStorage.getItem(key);
    assert.deepEqual(JSON.parse(pref),{water:1,reward:0});
    select(w,'fightHint',0);
    pref=w.localStorage.getItem(key);
    assert.deepEqual(JSON.parse(pref),{water:1,reward:0,fightHint:0});
    assert.equal(w.localStorage.getItem(saveKey),before);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
  const resume=boot(seed(),undefined,{storage:{[key]:pref}});
  try {
    assert.equal(resume.window.shuWaterLevel(),1);
    assert.equal(resume.window.shuFxLevel(),0);
    assert.equal(read(resume.window,'effectLevel("fightHint")'),0);
    assert.deepEqual(resume.errors,[]);
  }finally{resume.dispose();}
});

test('malformed preferences and blocked device writes keep the current play session usable',()=>{
  const app=boot(seed(),undefined,{storage:{[key]:'{"water":7,"reward":"0"}'}});
  const w=app.window;
  try{
    assert.deepEqual(read(w,'[shuWaterLevel(),shuFxLevel()]'),[2,2]);
    w.openOptions();
    w.Storage.prototype.setItem=()=>{throw Error('Quota');};
    select(w,'water',0);
    assert.match(w.document.querySelector('#optionsNotice').textContent,/今回だけ/);
    assert.deepEqual(read(w,'[shuWaterLevel(),shuFxLevel()]'),[0,2]);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
test('a fixed shark encounter keeps the same cast, hook window and resources at all effect levels',()=>{
  function simulate(level) {
    const app=boot({...seed(),soundEnabled:false},undefined,{storage:{[key]:{water:level,reward:level}}});
    const w=app.window;
    try {
      w.eval(`
        cast(fishingSpots[0]); beginFishing();
        pick=()=>fish.find(f=>f.id==='hoojirozame');
        Date.now=()=>50000; Math.random=()=>.52;
        battle.cast=78; launchSurfaceCast(); settleSurfaceCast();
        syncSurfaceCastRig(50500); clearInterval(timer);
      `);
      const cast=read(w,'[battle.spot,battle.biteAt,battle.nibbleAt,battle.specimen,battle.castDistance,s.money,s.baits,s.hp,s.gameMinutes]');
      w.startFight();
      assert.equal(w.eval('!!battle.whiteShark'),level>0);
      w.endBattle();
      assert.equal(w.ShuFishTells.music(),1);
      assert.equal(w.document.querySelector('.catch-measure'),null);
      assert.deepEqual(app.errors,[]);
      return cast;
    }finally{app.dispose();}
  }
  const off=simulate(0);
  assert.deepEqual(simulate(1),off);
  assert.deepEqual(simulate(2),off);
});
