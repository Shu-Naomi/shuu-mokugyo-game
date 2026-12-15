'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {boot,seed}=require('./game-harness.cjs');

test('a first legendary catch waits for the player, grants one souvenir, and returns to the same shore',()=>{
  const app=boot({...seed(),soundEnabled:false,dog:'shuu',dogFollowing:true});
  const run=source=>app.window.eval(source);
  const get=id=>app.window.document.getElementById(id);
  try {
    run(`lakeEffects.reward=2;s.ownedRods.push("tideMaster");s.ownedHooks.push("large");
      Object.assign(s,{gameMinutes:1170,mapRegion:"offshore",x:218,y:55,selectedRod:"tideMaster",
        selectedBait:"liveMinnow",selectedHook:"large"});s.baits.liveMinnow=5;
      cast({zone:"sea",offshoreType:"east"});
      window.landLord=()=>{challengeBlackCurrent();battle.cast=85;launchSurfaceCast();settleSurfaceCast();startFight();caught();};
      landLord()`);
    const card=get('catchCard');
    assert.equal(card.dataset.lord,'kurouzu');
    assert.ok(card.classList.contains('show')&&card.hasAttribute('data-fanfare'));
    assert.ok(!get('landingDog').hidden);
    assert.match(get('lordPrize').textContent,/初獲得.*黒渦の潮紋章.*黒潮を制した者/);
    assert.ok(run('!catchTimer && s.caught.kurouzu===1'));
    get('catchClose').click();
    assert.ok(run('battle.phase==="prep" && battle.offshoreType==="east"'));
    assert.equal(card.dataset.lord,undefined);
    assert.equal(get('lordPrize').childElementCount,0);
    run('landLord()');
    assert.equal(get('lordPrize').childElementCount,0);
    assert.ok(run('!!catchTimer && s.caught.kurouzu===2'));
    get('catchClose').click();
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose()}
});

test('the fish book reads old catch counts without modifying them, including with effects off',()=>{
  const app=boot({...seed(),soundEnabled:false,caught:{kurouzu:1},dogFollowing:false});
  const run=source=>app.window.eval(source);
  try {
    assert.match(run('fishdexKnownDetail(fish.find(f=>f.id==="kurouzu"))'),/黒渦の潮紋章/);
    assert.equal(run('lordPrize("starNushi")'),"");
    assert.equal(run('lordPrize("funa")'),"");
    assert.ok(run('fish.filter(f=>ShuRegional.legendary(f.id)).every(f=>lordHonours[f.id]?.length===2)'));
    run('lakeEffects.reward=0;showCatchCard(fish.find(f=>f.id==="kurouzu"),false)');
    assert.ok(run('!$("#catchCard").hasAttribute("data-fanfare") && $("#landingDog").hidden'));
    run('hideCatchCard();showCatchCard(fish.find(f=>f.id==="funa"),false)');
    assert.ok(run('!$("#catchCard").hasAttribute("data-lord") && s.caught.kurouzu===1'));
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose()}
});
