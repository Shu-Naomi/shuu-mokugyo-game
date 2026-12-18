'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./game-harness.cjs');

function hooked(w) {
  w.eval(`
    s.ownedRods.push("tideMaster"); s.ownedHooks.push("large"); s.baits.liveMinnow=3;
    Object.assign(s,{selectedRod:"tideMaster",selectedBait:"liveMinnow",selectedHook:"large",
      gameMinutes:1170,mapRegion:"offshore",x:218,y:55,fightMode:"rod"});
    cast({zone:"sea",offshoreType:"east"}); challengeBlackCurrent();
    battle.cast=85; launchSurfaceCast(); settleSurfaceCast();
    battle.biteShownAt=Date.now(); startFight(); releaseBattleAction(); clearInterval(timer);
    const originalInterval=window.setInterval;
    window.setInterval=(fn,ms)=>{if(ms===120)window.advanceRod=fn;return 0;};
    battleTick();window.setInterval=originalInterval;
    stopBattleFishArt();
  `);
}

test('touch, keyboard and paused inputs share a clock through the island finale and landing',()=>{
  const app=boot(),w=app.window,run=code=>w.eval(code),q=s=>w.document.querySelector(s);
  try{
    hooked(w);
    assert.equal(q('#rodPanel').hidden,false);
    assert.equal(q('#fightHint').hidden,true);
    assert.equal(q('#rodWater').hidden,false);
    assert.match(q('#rodNote').textContent,/PERFECT/);
    assert.equal(run('battle.f.id'),'kurouzu');
    assert.equal(run('currentSoundScene().music'),'rod-kurouzu');
    w.pressBattleAction();
    let inputs=0,vortex=0,finished=false;
    const stages=new Set();
    const flick=()=>w.dispatchEvent(new w.KeyboardEvent('keydown',{key:' ',bubbles:true}));
    const pad=q('#rodPad');
    const swipe=dir=>{
      const [x,y]={left:[28,72],right:[116,72],up:[72,28],down:[72,116]}[dir];
      for(const [type,clientX,clientY,ms] of [['down',72,72,0],['move',x,y,80],['up',x,y,100]]){
        const e=new w.MouseEvent('pointer'+type,{bubbles:true,cancelable:true,clientX,clientY});
        Object.defineProperties(e,{pointerType:{value:'touch'},pointerId:{value:1},timeStamp:{value:ms}});
        pad.dispatchEvent(e);
      }
    };
    for(let i=0;i<1800&&run('battle.phase==="fight"');i++){
      const d=run('battle.rodDuel');
      stages.add(d.stage);
      assert.equal(pad.querySelector('.lit, .rod-ready'),null,'the compass must not give away the guard');
      if(d.phase==='finish'){
        w.releaseBattleAction();
        flick();
        assert.equal(d.phase,'victory');
        finished=true;
      }else if(w.ShuRodDuel.pending(d)){
        assert.ok(q('#rodCue').hidden);
        assert.equal(pad.classList.contains('guard-gold'),w.ShuRodDuel.just(d));
        w.releaseBattleAction();
        if(!w.ShuRodDuel.just(d)){
          w.advanceRod();
          continue;
        }
        if(!inputs){
          const tick=run('battle.rodDuel.tick');
          w.pauseBattle();w.advanceRod();swipe(d.dir);
          assert.equal(run('currentSoundScene().music'),null);
          assert.equal(run('battle.rodDuel.tick'),tick);
          assert.equal(run('battle.rodDuel.answer'),null);
          w.resumeBattle();
          assert.equal(run('currentSoundScene().music'),'rod-kurouzu');
        }
        if(run('battle.rodDuel.finale')){
          assert.equal(q('#rodDistance').textContent,'残り 5m');
          vortex++;
        }
        // Read the same turn and pitch as the painted fish, never the internal
        // answer or the screen reader's description.
        const {frame,angle}=run('fightResistancePose(battle.rodDuel)');
        const right=frame<3;
        const dir=Math.abs(angle)>45 ? ((angle>0)===right?'down':'up') : right?'right':'left';
        if(++inputs%2===0)swipe(dir);
        else{
          w.dispatchEvent(new w.KeyboardEvent('keydown',{key:'Arrow'+dir[0].toUpperCase()+dir.slice(1),bubbles:true}));
        }
        assert.equal(run('battle.rodDuel.answer'),'turn');
        assert.equal(q('#rodPad .lit'),null);
        assert.doesNotMatch(q('#rodChain').textContent,/5\/4/);
      }else if(d.phase==='open'||d.phase==='calm'){
        w.pressBattleAction();
        if(d.phase==='open'&&d.hits<(d.windowKind==='risk'?2:3)&&
           (!d.hits||d.tick-d.struckAt>=3)&&run('ShuRodDuel.canFlick(battle)')) flick();
      }else w.releaseBattleAction();
      w.advanceRod();
      assert.ok(run('Number.isFinite(battle.x+battle.y+battle.ten)'));
    }
    assert.deepEqual([...stages],[1,2,3]);
    assert.equal(vortex,5);
    assert.ok(finished);
    assert.equal(run('battle.phase'),'landing');
    assert.equal(run('currentSoundScene().music'),null);
    assert.equal(q('#rodPanel').hidden,true);
    assert.equal(q('#rodWater').hidden,true);
    assert.equal(q('#fishScene').classList.contains('duel-rod'),false);
    run('clearTimeout(landingTimer);caught()');
    assert.equal(run('s.caught.kurouzu'),1);
    assert.equal(run('s.catchMemories.kurouzu.first.fightMode'),'rod');
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

test('sending line from B stops reeling, a break clears the panel and the next fight stays in gauge mode',()=>{
  const app=boot(),w=app.window,run=code=>w.eval(code),q=s=>w.document.querySelector(s);
  try{
    hooked(w);
    run('battle.ten=55;pressBattleAction();wait()');
    assert.equal(run('battle.reeling'),false);
    assert.ok(run('battle.ten<55'));
    run('releaseBattleAction();pressBattleAction();for(let i=0;i<150&&battle?.phase==="fight";i++)advanceRod()');
    assert.ok(run('battle?.phase!=="fight"'));
    assert.equal(q('#rodPanel').hidden,true);
    assert.equal(q('#rodWater').hidden,true);
    run(`releaseBattleAction();endBattle();s.fightMode="gauge";
      cast({zone:"sea",offshoreType:"east"});challengeBlackCurrent();
      battle.cast=85;launchSurfaceCast();settleSurfaceCast();startFight();clearInterval(timer);`);
    assert.equal(run('battle.fightMode'),'gauge');
    assert.equal(run('battle.rodDuel'),undefined);
    assert.equal(q('#rodPanel').hidden,true);
    assert.match(q('#pull').textContent,/離して待つ/);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
