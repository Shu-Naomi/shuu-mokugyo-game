'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {JSDOM}=require('jsdom');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species');
const fishing=scripts.load('fishing-duel');

function cast(){
  const id='kurouzu';
  const equipment=fishing.rod({},'tideMaster',{tideMaster:{power:38,control:1.95}});
  const b={f:{id},equipment,startMeters:25,x:42,y:50,swimTick:0,mood:{}};
  duel.begin(b,{seed:451,species:species.get(id),strength:fishing.fishStrength[id],
    minimum:fishing.minStrength[id],legend:true});
  return b;
}
function setup(t){
  const {window:w}=new JSDOM(`<main id="fishScene"><canvas id="rodWater"></canvas>
    <div id="battleFish"></div><button id="pull"></button><button id="wait"></button></main>`,
    {runScripts:'outside-only'});
  t.after(()=>w.close());
  w.ShuRodDuel=duel;
  w.eval(fs.readFileSync(path.join(__dirname,'..',scripts.file('rod-panel')),'utf8'));
  const panel=w.ShuRodPanel,q=s=>w.document.querySelector(s);
  panel.mount(q('#fishScene'),()=>{});
  const b=cast(),d=b.rodDuel;
  Object.assign(d,{phase:'open',answer:'turn',boost:1});
  b.reeling=true;
  return {b,d,panel,gain:q('#rodGain'),pull:q('#pull'),paint:(fx=2)=>panel.paint(b,b.f.id,fx)};
}

test('fast reel counts metres once per tick, independent of repaints or effect settings',t=>{
  const {b,d,panel,gain,pull,paint}=setup(t);
  b.retrieval=.18;
  panel.track(b,.1,.032); // 2 m closer, of which 0.8 m came from the strike.
  const speed=panel.rush(b);
  assert.ok(speed>0&&speed<=1);
  paint();paint();
  assert.ok(!gain.hidden&&pull.classList.contains('rod-fast'));
  assert.match(gain.textContent,/−1\.2m/);
  assert.equal(panel.rush(b),speed);
  paint(0);
  assert.ok(gain.hidden&&!pull.classList.contains('rod-fast'));
  d.tick++;
  b.retrieval=.20;
  panel.track(b,.18);
  paint(1);
  assert.ok(!gain.hidden);
  assert.match(gain.textContent,/−1\.7m/);
  b.pausedAt=123;
  assert.equal(panel.rush(b),0);
  b.pausedAt=0;
  panel.release(b);
  assert.ok(gain.hidden&&!pull.classList.contains('rod-fast'));
  assert.equal(panel.rush(b),0);
  d.tick++;
  b.retrieval=.22;
  panel.track(b,.20);
  paint();
  assert.match(gain.textContent,/−0\.5m/);
});

test('fast reel needs a turned or exhausted opening, a held reel and positive net distance',t=>{
  const {b,d,panel,paint,gain}=setup(t);
  for(const [phase,answer,held,delta,bonus] of [
    ['calm',null,true,.1,0],['run','turn',true,.1,0],['open','good',true,.1,0],
    ['open','turn',false,.1,0],['open','turn',true,-.01,0],['open','turn',true,.02,.02]
  ]){
    Object.assign(d,{phase,answer});
    b.reeling=held;
    b.retrieval=.2+delta;
    panel.track(b,.2,bonus);
    paint();
    assert.equal(panel.rush(b),0);
    assert.ok(gain.hidden);
  }
  Object.assign(d,{answer:null,exhausted:true});
  b.retrieval=.6;
  panel.track(b,.2);
  paint();
  assert.equal(panel.rush(b),1);
  assert.match(gain.textContent,/−10\.0m/);
  assert.equal(panel.rush(cast()),0);
  panel.track(b,.6);
  assert.equal(panel.rush(b),0);
  d.tick+=5;
  paint();
  assert.ok(gain.hidden);
});

test('strike advance consumes available distance first at both the weak rod and last 5 m caps',t=>{
  const {b,d,panel,paint,gain}=setup(t);
  for(const weak of [true,false]){
    const cap=weak?.6:1-5/b.startMeters;
    const previous=cap-.02;
    Object.assign(d,{weak,advance:.012,rate:.03,hitStop:1});
    b.retrieval=previous;
    assert.equal(duel.step(b),'stop');
    assert.equal(b.retrieval,previous);
    const bonus=d.advance;
    assert.equal(duel.step(b),'move');
    assert.equal(b.retrieval,cap);
    panel.track(b,previous,bonus);
    paint();
    assert.match(gain.textContent,/−0\.2m/);
    panel.release(b);
    b.retrieval=previous;
    d.advance=.03;
    assert.equal(duel.step(b),'move');
    panel.track(b,previous,.03);
    paint();
    assert.ok(gain.hidden);
    assert.equal(panel.rush(b),0);
  }
});

test('tracking the same seeded inputs leaves every combat tick, victory and line break unchanged',t=>{
  const {panel}=setup(t);
  for(const expected of ['land','break']){
    const control=cast(),tracked=cast();
    let active=false,outcome;
    for(let i=0;i<1400;i++){
      const d=control.rodDuel,skilled=expected==='land';
      const reel=!skilled||(!d.finale&&(d.phase==='calm'||d.phase==='open'||(d.phase==='run'&&d.answer==='turn')));
      const guard=skilled&&duel.just(d)&&d.dir,finish=skilled&&d.phase==='finish';
      for(const b of [control,tracked]){
        b.reeling=reel;
        if(guard)duel.counter(b,guard);
        if(finish)duel.flick(b,'right');
      }
      const previous=tracked.retrieval,bonus=tracked.rodDuel.advance||0;
      outcome=duel.step(control);
      assert.equal(duel.step(tracked),outcome);
      if(outcome==='move'){
        panel.track(tracked,previous,bonus);
        if(panel.rush(tracked)>0)active=true;
      }
      assert.deepEqual(tracked,control);
      if(outcome==='land'||outcome==='break')break;
    }
    assert.equal(outcome,expected);
    if(expected==='land')assert.ok(active);
  }
});

test('game clock skips hit stop and redraws, and the boss finale mutes only music',t=>{
  const app=require('./game-harness.cjs').boot(),w=app.window,run=code=>w.eval(code);
  t.after(()=>app.dispose());
  run(`
    s.ownedRods.push("tideMaster");s.ownedHooks.push("large");s.baits.liveMinnow=3;
    Object.assign(s,{selectedRod:"tideMaster",selectedBait:"liveMinnow",selectedHook:"large",
      gameMinutes:1170,mapRegion:"offshore",x:218,y:55,fightMode:"rod"});
    cast({zone:"sea",offshoreType:"east"});challengeBlackCurrent();
    battle.cast=85;launchSurfaceCast();settleSurfaceCast();startFight();
    releaseBattleAction();clearInterval(timer);stopBattleFishArt();ShuFishTells.end();
    window.d=battle.rodDuel;
    window.stats=[];
    const track=ShuRodPanel.track;
    ShuRodPanel.track=(b,previous,bonus)=>{stats.push([previous,bonus]);track(b,previous,bonus)};
    Object.assign(d,{phase:"open",hitStop:1,boost:1,answer:"turn",advance:.02,elapsed:0});
    battle.reeling=true;battle.retrieval=.1;
    gameAudio.context={currentTime:10,state:"suspended"};
    audioOptions={...audioOptions,bgmVolume:67,seVolume:42};
    const bus=()=>({gain:{value:1,cancelScheduledValues(){},setValueAtTime(){},
      linearRampToValueAtTime(level){this.value=level;}}});
    gameAudio.music=bus();gameAudio.effects=bus();applyAudioMix();
  `);
  function mix(phase,music){
    assert.equal(w.d.phase,phase);
    assert.equal(run('gameAudio.music.gain.value'),music);
    assert.equal(run('gameAudio.effects.gain.value'),.42);
  }
  run('rodFightStep()');
  assert.equal(w.stats.length,0);
  run('rodFightStep();drawBattle();drawBattle()');
  assert.equal(w.stats.length,1);
  assert.deepEqual([...w.stats[0]],[.1,.02]);
  mix('open',.67);
  run(`Object.assign(d,{stage:3,exhausted:true,elapsed:d.duration-1});
    battle.retrieval=1-5/battle.startMeters;rodFightStep()`);
  mix('final',0);
  run('d.elapsed=d.duration-1;rodFightStep()');
  mix('tell',.67);
  run(`Object.assign(d,{phase:"run",elapsed:d.duration-1,part:4,total:5,finalHits:5,answer:"turn"});
    rodFightStep()`);
  mix('finish',0);
  run('rodInput("flick","right")');
  mix('victory',.67);
  run('d.phase="finish";applyAudioMix();closeRodDuel()');
  assert.equal(run('gameAudio.music.gain.value'),.67);
  assert.deepEqual(app.errors,[]);
});

test('reel accelerates one looping voice, yields to cues and stops on mute or release',()=>{
  const sound=scripts.load('rod-sound'),sources=[],speeds=[];
  const context={state:'running',currentTime:2,
    createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
    createBufferSource(){
      const node={playbackRate:{setTargetAtTime(rate){speeds.push(rate);}},
        connect(to){this.to=to;},disconnect(){this.to=null;},
        start(when){this.when=when;},stop(){this.stopped=true;}};
      sources.push(node);
      return node;
    }
  };
  const bus={context,destination:{}};
  let audible=true;
  const player=sound.create(()=>audible?bus:null);
  assert.ok(player.rush(.2)&&player.rush(.2)&&player.rush(1));
  assert.equal(sources.length,1);
  assert.equal(sources[0].loop,true);
  assert.equal(speeds.length,2);
  assert.ok(speeds[1]>speeds[0]);
  for(const effect of ['cue','guard','finish','victory'])assert.ok(player.play(effect,1));
  assert.ok(sources[0].stopped);
  assert.equal(sources.at(-1).when,2.2);
  assert.equal(player.rush(.9),false);
  player.stop();
  assert.ok(player.rush(.3));
  audible=false;
  assert.equal(player.rush(.3),false);
  assert.ok(sources.at(-1).stopped);
  audible=true;
  assert.ok(player.rush(.5));
  player.rush(0);
  assert.ok(sources.every(source=>source.stopped&&!source.to));
});

test('guard and finish displacements leave playable swipe targets and simulation positions intact',t=>{
  const {b,d,panel}=setup(t);
  const resting={offsetX:0,offsetY:0,rotation:0,displayFacing:1};
  const pose=at=>{const p={...resting};panel.accent(b,p,at);return p;};
  Object.assign(d,{bendX:1,bendY:0,spark:{at:10,effect:'parry'}});
  assert.ok(duel.canFlick(b,true));
  assert.deepEqual(pose(110),resting);
  Object.assign(d,{phase:'run',part:0,total:2});
  assert.ok(pose(110).offsetX<0);
  d.answer=null;
  assert.deepEqual(pose(110),resting);
  Object.assign(d,{phase:'victory',spark:{at:10,effect:'finish'}});
  assert.ok(pose(165).offsetY<0);
  assert.ok(pose(165).rotation>0);
  assert.ok(Math.abs(pose(1100).offsetY)<1e-6);
  assert.deepEqual([b.x,b.y],[42,50]);
});
