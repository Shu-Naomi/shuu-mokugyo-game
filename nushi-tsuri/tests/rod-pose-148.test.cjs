const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read} = require('./game-harness.cjs');

test('rod tells, fatigue and the last Kurozu turn share the hook pose without changing thrust', () => {
  const app = boot({...seed(), hp:100}, {fishScene:[844,328], battleFish:[286,143]});
  const w = app.window;
  try {
    w.eval(`cast();beginFishing();battle.cast=50;launchSurfaceCast();settleSurfaceCast();
      battle.f=fish.find(f=>f.id==='koi');Date.now=()=>10000;startFight();clearInterval(timer);
      stopBattleFishArt();releaseBattleAction();
      Object.assign(battle,{phase:'fight',facing:1,turning:null,nushiWindow:null,gillWash:null,
        holdLoad:0,edgeLoad:0,turnRoll:0,pitch:0,renderAngle:0});
      function sampleRodPose(phase,fatigue=0,mode='rod',motion='dive'){
        Object.assign(battle,{fightMode:mode,mouthPhase:0,swimPhase:0,
          rodDuel:{phase,progress:.5,dir:'left',motion,fatigue}});
        animateFishBody({calm:true},1);
        renderBattleFish();
        const data=$('#battleFish').dataset;
        return {rate:battle.strokeRate,breath:battle.mouthPhase,pose:battleFishVisualPose().rotation,
          bend:+data.resistanceBend,frame:+data.spriteFrame,gape:+data.rodGape||0,
          simulation:[battle.x,battle.y,battle.facing,battle.swimPhase,battle.tailStroke]};
      }`);
    const fresh = read(w, "sampleRodPose('calm')");
    const tired = read(w, "sampleRodPose('calm',1)");
    assert.ok(tired.rate < fresh.rate && tired.breath > fresh.breath && tired.pose > fresh.pose);
    const dive = read(w, "sampleRodPose('tell')");
    const leap = read(w, "sampleRodPose('tell',0,'rod','leap')");
    assert.ok(dive.bend > 1 && dive.frame > 0 && dive.frame < 3);
    assert.ok(dive.pose > 0 && leap.pose < 0);
    assert.ok(read(w, "sampleRodPose('run',1)").rate > dive.rate);
    for (const sample of [dive, leap, tired]) assert.deepEqual(sample.simulation, fresh.simulation);
    for (const mode of ['gauge','nushi']) {
      const plain = read(w, "sampleRodPose('tell',1,'" + mode + "')");
      assert.equal(plain.bend, 0);
      assert.equal(plain.rate, fresh.rate);
      assert.equal(plain.breath, fresh.breath);
    }
    w.eval("battle.f=fish.find(f=>f.id==='kurouzu');battle.facing=-1");
    const final = read(w, "sampleRodPose('final',1)");
    assert.equal(final.frame, 3);
    assert.equal(final.gape, 1);
    assert.equal(final.simulation[2], -1);
    assert.equal(read(w, "sampleRodPose('run',1)").gape, 0);
    w.eval('matchMedia=()=>({matches:true})');
    assert.equal(read(w, "sampleRodPose('final',1)").gape, 0);
    assert.equal(read(w, "sampleRodPose('tell')").bend, 0);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
