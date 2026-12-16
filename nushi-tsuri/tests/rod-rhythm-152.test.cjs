'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const scripts=require('./fixtures/current-game-scripts.cjs');
const duel=scripts.load('rod-duel'),species=scripts.load('rod-species');

function cast(seed,practice=false,giant=false){
  const b={f:{id:'koi'},practice,equipment:{strength:40,control:1,power:22},
    mood:{},x:42,y:55,startMeters:18};
  const pull=giant?1.75:1;
  if(giant)b.specimen={tierId:'giant',pullMultiplier:pull};
  duel.begin(b,{species:species.get('koi'),strength:2.9,seed,pull});
  return b;
}
function until(b,ready){
  for(let i=0;i<80;i++){
    if(ready(b.rodDuel))return;
    assert.notEqual(duel.step(b),'break');
  }
  assert.fail('Missing cue during '+b.rodDuel.phase);
}

function wave(seed,giant=false){
  const b=cast(seed,false,giant),d=b.rodDuel,arrows=[];
  until(b,duel.pending);
  const count=d.total;
  for(let i=0;i<count;i++){
    until(b,duel.pending);
    const {seed:state,dir,zone,duration,justStart,justEnd,tick}=d;
    assert.equal(d.part,i);
    assert.equal(d.total,count);
    assert.ok(justStart>0 && justEnd<=1);
    assert.ok(Math.round((justEnd-justStart)*duration)>=3);
    if(!i)assert.equal(dir,d.species.dir);
    else {
      assert.notEqual(dir,arrows[i-1].dir);
      assert.notEqual(zone,arrows[i-1].zone);
    }
    const sim=structuredClone(b);
    for(let t=0;t<duration;t++){
      const cue=sim.rodDuel;
      assert.deepEqual([cue.seed,cue.dir,cue.justStart,cue.justEnd],[state,dir,justStart,justEnd]);
      assert.equal(duel.just(cue),t/duration>=justStart&&t/duration<justEnd);
      duel.step(sim);
    }
    arrows.push({dir,zone,duration,justStart,justEnd});
    assert.ok(duel.counter(b,dir));
    until(b,()=>duel.pending(d)||d.phase==='open');
    assert.equal(d.tick-tick,3,'a regular guard skips the rest of the countdown');
  }
  return arrows;
}

test('koi varies its follow-ups, direction, rhythm and gold band only between cues',()=>{
  const waves=Array.from({length:36},(_,i)=>wave(i*1973));
  const giants=Array.from({length:36},(_,i)=>wave(i*1973,true));
  assert.deepEqual(new Set(waves.map(w=>w.length)),new Set([1,2]));
  assert.ok(giants.some(w=>w.length===3));
  const extra=giants.flatMap(w=>w.slice(1));
  assert.equal(new Set(extra.map(a=>a.dir)).size,4);
  assert.equal(new Set(extra.map(a=>a.duration)).size,3);
  assert.ok(extra.some(a=>a.justEnd===1));
  assert.ok(extra.some(a=>a.justStart<=.5&&a.justEnd>.5));
  assert.deepEqual(wave(1973),waves[1]);
});

test('three perfect guards allow a fast three-hit reply with no fourth hit',()=>{
  const b=cast(1205,false,true),d=b.rodDuel;
  for(let i=0;i<3;i++){
    until(b,duel.just);
    assert.equal(d.total,3);
    assert.equal(d.dir,['up','left','down'][i]);
    assert.equal(duel.counter(b,d.dir),true);
    assert.equal(d.justChain,i+1);
    assert.equal(d.notice.effect,i===2?'stun':'parry');
    assert.equal(duel.canFlick(b),i===2);
  }
  for(const [dir,effect,amount] of [['right','riposte',28],['left','slash2',11],['right','slash3',16]]){
    const hp=duel.stamina(d);
    assert.equal(duel.flick(b,dir),true);
    assert.equal(d.damage.amount,amount);
    assert.equal(d.damage.amount,hp-duel.stamina(d));
    assert.equal(d.notice.effect,effect);
    assert.equal(duel.flick(b,dir),false);
    assert.equal(duel.canFlick(b,true),d.hits<3);
    duel.step(b);
  }
  until(b,()=>d.phase==='open');
  assert.equal(duel.flick(b,'left'),false);
  assert.equal(d.hits,3);
});

test('practice keeps a longer single cue, and empty stamina cannot generate extra hits',()=>{
  const b=cast(1205,true),d=b.rodDuel;
  until(b,duel.pending);
  assert.equal(d.total,1);
  assert.ok(d.duration>=14);
  assert.equal(duel.counter(b,d.dir),true);
  d.fatigue=.99;
  assert.ok(duel.flick(b,'left'));
  assert.equal(d.damage.amount,1);
  until(b,()=>d.phase==='open'&&d.elapsed>=3);
  assert.equal(duel.stamina(d),0);
  assert.equal(duel.canFlick(b),false);
});
