const test=require("node:test");
const assert=require("node:assert/strict");
const {boot,seed}=require("./game-harness.cjs");

test("night tackle screen offers both casts and guides missing equipment without charging",()=>{
  const app=boot({...seed(),soundEnabled:false}),w=app.window;
  const run=code=>w.eval(code), q=id=>w.document.querySelector(id);
  const click=id=>q(id).click();
  try {
    run('Object.assign(s,{gameMinutes:720,mapRegion:"offshore",x:218,y:55,ownedHooks:["medium"],selectedHook:"medium"});cast({zone:"sea",offshoreType:"east"});wait()');
    assert.ok(q("#tackleAbyssCast").hidden);
    run('close();s.gameMinutes=1200;renderFishingPreparation()');
    click("#abyssCast");
    const challenge=q("#tackleAbyssCast");
    assert.ok(q("#tackle.open")&&!challenge.hidden&&challenge.disabled);
    assert.match(challenge.textContent,/サムの店.*海王の竿.*活き小魚.*ハリ大/);
    assert.equal(q('[data-cast-tackle="rod"]').getAttribute("aria-pressed"),"true");
    run('s.ownedRods.push("tideMaster");s.ownedHooks.push("large");s.baits.liveMinnow=2;renderTackle()');
    click('#rodOptions [data-pick-rod="tideMaster"]');
    click('[data-cast-tackle="bait"]');
    click('#baitOptions [data-pick-bait="liveMinnow"]');
    assert.ok(challenge.disabled);
    assert.match(challenge.textContent,/ハリ大を装備/);
    click('[data-cast-tackle="hook"]');
    click('#hookOptions [data-pick-hook="large"]');
    assert.equal(challenge.disabled,false);
    click("#beginCast");
    assert.ok(run('battle.phase==="cast"&&!battle.blackCurrent'));
    run("wait();wait()");
    click("#tackleAbyssCast");
    run("clearInterval(timer)");
    assert.ok(run('battle.phase==="cast"&&battle.blackCurrent&&!$("#tackle").classList.contains("open")'));
    assert.ok(run("s.baits.liveMinnow===2&&s.gameMinutes===1200"));
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test("short casts keep a useful cue until deep water and only a real bite invites a hook set",()=>{
  const app=boot({...seed(),soundEnabled:false}),run=code=>app.window.eval(code);
  try {
    run(`s.ownedRods.push("tideMaster");s.ownedHooks.push("large");s.baits.liveMinnow=2;
      Object.assign(s,{gameMinutes:1200,mapRegion:"offshore",x:218,y:55,
        selectedRod:"tideMaster",selectedBait:"liveMinnow",selectedHook:"large"});
      cast({zone:"sea",offshoreType:"east"});challengeBlackCurrent();clearInterval(timer);
      battle.cast=20;launchSurfaceCast();updateSurfaceCastAim(42)`);
    assert.match(run('$("#battleMsg").textContent'),/消費していない.*深場/);
    assert.ok(run("s.baits.liveMinnow===2&&s.gameMinutes===1200"));
    run("battle.cast=88;updateSurfaceCastAim(88)");
    assert.match(run('$("#battleMsg").textContent'),/深場.*Aで投げる/);
    run("launchSurfaceCast();settleSurfaceCast();syncBitePhase(battle.nibbleAt)");
    assert.ok(run('battle.phase==="wait" && s.baits.liveMinnow===1'));
    assert.doesNotMatch(run('$("#pull").textContent'),/合わせる/);
    run("syncBitePhase(battle.biteAt)");
    assert.match(run('$("#pull").textContent'),/今だ！.*合わせる！/);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});
