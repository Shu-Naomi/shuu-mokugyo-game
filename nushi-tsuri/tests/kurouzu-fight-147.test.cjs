const test = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./game-harness.cjs');

test('a rush can be waited out or countered with one B, even at low tension', () => {
  const app = boot();
  const run = source => app.window.eval(source);
  const hint = () => run('$("#fightHint").hidden ? "" : $("#fightHint").textContent');
  const message = () => run('$("#battleMsg").textContent');
  try {
    run(`
      s.ownedRods.push("tideMaster"); s.ownedHooks.push("large"); s.baits.liveMinnow=3;
      Object.assign(s,{selectedRod:"tideMaster",selectedBait:"liveMinnow",selectedHook:"large",
        gameMinutes:1170,mapRegion:"offshore",x:218,y:55,fightMode:"gauge"});
      cast({zone:"sea",offshoreType:"east"}); challengeBlackCurrent();
      battle.cast=85; launchSurfaceCast(); settleSurfaceCast(); startFight();
      clearInterval(timer);
      const originalInterval = window.setInterval;
      window.setInterval=(fn,ms)=>{ if(ms===120)window.fightStep=fn; return 0; };
      battleTick(); window.setInterval=originalInterval;
      Object.assign(battle,{gillWash:null,nextGillWashTick:10000,ten:12,
        retrieval:.42,nushiStage:2,awaitFightRelease:false,reeling:true,
        gillRecovery:5,recoveryMessage:"今が巻き時！"});
      window.useMood=id=>applyFightMood(fightProfiles.kurouzu.moods.find(m=>m.id===id),2);
      lakeEffects.fightHint=1; useMood("sweep"); fightStep();
    `);
    assert.match(hint(), /Aを離す/);
    assert.match(message(), /大蛇行.*離せ/);
    run('setBattleReeling(false); useMood("rush"); fightStep()');
    assert.equal(run('battle.mood.id'), 'rush');
    assert.ok(run('battle.ten < 18'));
    assert.match(hint(), /B.*送る/);
    assert.match(message(), /猛進.*B/);
    const before = run('battle.retrieval');
    run('lakeEffects.fightHint=2; wait()');
    assert.match(message(), /猛進をいなした/);
    assert.match(hint(), /巻く/);
    assert.equal(run('battle.mood.id'), 'rest');
    assert.ok(run('battle.mood.min > fightProfiles.kurouzu.moods.find(m=>m.calm).max'));
    const cost = run('battle.retrieval');
    assert.ok(cost < before);
    // Rendering a full battle frame can outlast the cooldown on a busy runner.
    // Check both ends of the interval against the actual B input time.
    const clock = app.window.Date, realNow = clock.now, sent = run('battle.lineFeedAt');
    assert.ok(Number.isFinite(sent) && sent > 0);
    let now = sent;
    try {
      clock.now = () => now;
      for (const delay of [0, 649]) {
        now = sent + delay;
        run('wait()');
        assert.equal(run('battle.retrieval'), cost);
        assert.match(message(), /少し待とう/);
      }
      now = sent + 650;
      assert.equal(run('lineFeedReady()'), true);
      run('pull(); fightStep()');
      assert.ok(run('battle.retrieval') > cost);

      // Keep the same clock through the next rush and its rendered hints.
      run('useMood("rush"); battle.lineFeedAt=Date.now(); fightStep()');
      assert.match(hint(), /離す/);
      now += 649;
      run('updateFightHint()');
      assert.match(hint(), /離す/);
      now += 1;
      run('updateFightHint()');
      assert.match(hint(), /B.*送る/);
      run('battle.lineFeedAt=0; battle.gillWash={}; updateFightHint()');
      assert.match(hint(), /離す/);
    } finally {
      clock.now = realNow;
    }
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('tension advice respects danger, line pressure, hint settings and classic controls', () => {
  const app = boot();
  const run = source => app.window.eval(source);
  try {
    assert.ok(run(`
      battle={phase:"fight",fightMode:"gauge",f:{id:"koi"},ten:5};
      Object.values(fightProfiles).every(p => p.moods.every(m => {
        battle.mood=m; battle.calm=!!m.calm;
        const cue=gaugeFightCue();
        return m.danger ? cue.action==="pause" :
          cue.action==="reel" && !/Aを離|巻くな/.test(gaugeFightMessage(cue,""));
      }))
    `));
    run('battle.mood={id:"rest",calm:true};battle.calm=true;battle.ten=78');
    assert.match(run('gaugeFightMessage(gaugeFightCue(),"")'), /離して/);
    run('battle.f={id:"kurouzu"};battle.mood={id:"rush",danger:true};lakeEffects.fightHint=0;updateFightHint()');
    assert.ok(run('$("#fightHint").hidden'));
    run('battle.fightMode="nushi";lakeEffects.fightHint=2;updateFightHint()');
    assert.ok(run('$("#fightHint").hidden && !blackCurrentRush()'));
    run('battle=null');
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
