'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const sound=require('./fixtures/current-game-scripts.cjs').load('rod-sound');
const {boot}=require('./game-harness.cjs');

test('rod sounds have finite waveforms, quiet endpoints, headroom and distinct streaks',()=>{
  for(const kind of ['cue','just','miss','feed','good','perfect','slash','slash2','slash3','riposte','guard','parry','whirlpool','breakthrough']){
    for(const chain of [1,2,3,4,5,6,7,8,99]){
      const data=sound.synth(kind,chain);
      const peak=Math.max(...data.map(Math.abs));
      assert.ok(peak>.025&&peak<.76,kind+' '+chain+' '+peak);
      assert.equal(Math.abs(data[0]),0);
      assert.ok(Math.abs(data.at(-1))<.001);
    }
  }
  const energy=(n,at)=>sound.synth('perfect',n).slice(Math.floor(sound.rate*at))
    .reduce((acc,x)=>acc+x*x,0);
  assert.ok(energy(3,.17)>energy(2,.17));
  assert.ok(energy(5,.22)>energy(4,.22));
  assert.ok(energy(7,.28)>energy(6,.28));
});

test('the rod player reuses each pitch, pans across the effects bus and releases every voice',()=>{
  const nodes=[],buffers=[];
  const node=()=>({connect(to){this.to=to;},disconnect(){this.to=null;},start(){this.started=true;},stop(){this.stopped=true;}});
  const ctx={state:'running',
    createBuffer(ch,n,hz){assert.equal(ch,1);assert.equal(hz,sound.rate);const pcm=new Float32Array(n);
      buffers.push(pcm);return {getChannelData:()=>pcm};},
    createBufferSource(){const source=node();nodes.push(source);return source;},
    createStereoPanner(){return {...node(),pan:{value:0}};}
  };
  let bus=null;
  const player=sound.create(()=>bus);
  assert.equal(player.play('good',1),false);
  bus={context:ctx,destination:{}};
  ctx.state='suspended';assert.equal(player.play('perfect',3),false);
  assert.equal(nodes.length,0);
  ctx.state='running';
  player.play('perfect',3,'left');player.play('perfect',3,'right');
  assert.equal(buffers.length,1);
  assert.ok(nodes[0].to.pan.value<0&&nodes[1].to.pan.value>0);
  assert.equal(nodes[0].to.to,bus.destination);
  nodes[0].onended();assert.equal(nodes[0].to,null);
  for(let i=0;i<25;i++)player.play('perfect',15+i);
  assert.equal(buffers.length,2);
  assert.equal(nodes.filter(n=>n.to).length,4);
  player.stop();player.stop();
  assert.ok(nodes.every(n=>!n.to));
  delete ctx.createStereoPanner;
  assert.ok(player.play('feed',1,'left'));
  assert.equal(nodes.at(-1).to,bus.destination);
  player.stop();
});

test('one cue per window, one hit per touch, no delayed sounds after pause or mute',()=>{
  const app=boot(),w=app.window,run=code=>w.eval(code),q=s=>w.document.querySelector(s);
  try{
    run(`cast();s.fightMode="rod";beginFishing();battle.cast=60;launchSurfaceCast();settleSurfaceCast();
      startFight();releaseBattleAction();clearInterval(timer);stopBattleFishArt();
      window.events=[];window.sampleCount=0;
      const rawPlay=rodSound.play;
      rodSound.play=(...args)=>{events.push(args[0]);return rawPlay(...args)};
      s.soundEnabled=true;audioOptions={...audioOptions,seVolume:80};
      gameAudio.unlocked=true;
      gameAudio.context={state:"running",createBuffer:(_,n)=>({getChannelData:()=>new Float32Array(n)}),
        createBufferSource:()=>({connect(){},disconnect(){},start(){sampleCount++},stop(){}})};
      gameAudio.effects={};
      window.d=battle.rodDuel;
      Object.assign(d,{phase:"tell",progress:.2,justStart:.5,justEnd:.75,dir:"right",notice:null,answer:null,chain:2});
      lakeEffects.reward=2;rodFeedback();rodFeedback();
      d.progress=.7;rodFeedback();rodFeedback();
    `);
    const key=q('#rodPad [data-rod=right]');
    assert.ok(key.classList.contains('rod-ready'));
    assert.equal(key.dataset.uiSound,'none');
    key.dispatchEvent(new w.Event('pointerdown',{bubbles:true,cancelable:true}));
    key.dispatchEvent(new w.MouseEvent('click',{bubbles:true,detail:1}));
    run('drawBattle();drawBattle()');
    assert.deepEqual([...w.events],['cue','just','parry']);
    assert.equal(w.sampleCount,3);
    assert.equal(run('d.spark.chain'),3);
    assert.match(q('#rodNote').textContent,/PERFECT!.*3連続/);
    assert.equal(run('d.chain'),3);
    run('pauseBattle();rodSound.play("good",2);resumeBattle();audioOptions.seVolume=0;rodSound.play("perfect",4);');
    assert.equal(w.sampleCount,3);
    run('audioOptions.seVolume=70;s.soundEnabled=false;rodSound.play("good",1);');
    assert.equal(w.sampleCount,3);
    run('gameAudio.context=null;gameAudio.unlocked=false;lakeEffects.reward=0;d.spark=null;d.answer=null;d.dir="down";d.notice=null;rodFeedback()');
    q('#rodPad [data-rod=down]').click();
    assert.equal(run('d.spark'),null);
    assert.equal(q('#rodNote').classList.contains('pop'),false);
    assert.equal(q('#rodPad .rod-fx'),null);
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});
