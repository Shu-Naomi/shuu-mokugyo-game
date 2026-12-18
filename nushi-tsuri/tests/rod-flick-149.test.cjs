'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const scripts = require('./fixtures/current-game-scripts.cjs');
const duel = scripts.load('rod-duel');
const species = scripts.load('rod-species');
const fishing = scripts.load('fishing-duel');
const regional = scripts.load('regional-nushi');

function cast(id='koi', rod='tideMaster', hookMs) {
  const rods = {bamboo:{power:16,control:1}, tideMaster:{power:38,control:1.95}};
  const b = {f:{id}, x:42, y:50, mood:{}, startMeters:25, phase:'fight',
    equipment:fishing.rod({},rod,rods)};
  duel.begin(b, {seed:1500, species:species.get(id), strength:fishing.fishStrength[id], hookMs,
    minimum:fishing.minStrength[id], legend:regional.legendary(id)});
  return b;
}

function until(b, ready) {
  for (let i=0; i<100; i++) {
    if (ready(b.rodDuel)) return;
    assert.notEqual(duel.step(b),'break');
  }
  assert.fail('Unexpected stall in '+b.rodDuel.phase);
}

function blocked(b) {
  const snapshot = structuredClone(b);
  assert.equal(duel.canFlick(b), false);
  assert.equal(duel.flick(b,'right'), false);
  assert.deepEqual(b,snapshot);
}

// Only the last guard in a sequence can open the counterattack.
function lastArrow(b) {
  const d=b.rodDuel;
  until(b,duel.pending);
  const count=d.total;
  assert.ok(count>=d.species.repeat && count<=3);
  for (let part=0;part<count-1;part++) {
    assert.equal(d.part,part);
    assert.ok(duel.counter(b,d.dir));
    blocked(b);
    until(b,d=>d.phase==='run');
    blocked(b);
    until(b,duel.pending);
  }
  assert.equal(d.part,count-1);
  blocked(b);
}

function strike(b, dir) {
  const d = b.rodDuel, before = d.fatigue;
  assert.equal(duel.canFlick(b), true);
  assert.equal(duel.flick(b,dir), true);
  assert.equal(d.damage.dir,dir);
  assert.ok(d.fatigue>before && d.fatigue<=1);
  assert.equal(d.damage.amount, Math.round((1-before)*100)-duel.stamina(d));
  blocked(b);
  return d.damage.amount;
}

test('the opening waits for hook release and a pause cannot spend a flick',()=>{
  const b = cast();
  until(b,d=>d.elapsed===5);
  blocked(b);
  duel.step(b);
  b.awaitFightRelease=true;
  blocked(b);
  b.awaitFightRelease=false;
  b.pausedAt=123;
  blocked(b);
  b.pausedAt=0;
  assert.equal(duel.flick(b,'feed'),false);
  strike(b,'down');
});

test('a perfect hook has one damage event and a well-timed B defends without dealing damage',()=>{
  const b = cast('koi','tideMaster',480), d = b.rodDuel;
  const hit = d.damage;
  assert.equal(hit.amount,10);
  assert.equal(duel.stamina(d),90);
  assert.equal(cast('koi','tideMaster',481).rodDuel.damage,null);
  lastArrow(b);
  until(b,duel.just);
  const fatigue = d.fatigue;
  assert.equal(duel.counter(b,'feed'),true);
  assert.equal(d.fatigue,fatigue);
  assert.equal(d.damage,hit);
  blocked(b);
  until(b,d=>d.phase==='open');
  assert.equal(strike(b,'right'),8);
});

test('compass guards defend without damage and improve the next flick, especially on perfect timing',()=>{
  const normal = cast();
  until(normal,d=>d.elapsed===6);
  const base = strike(normal,'left');
  function guarded(when) {
    const b = cast(), d = b.rodDuel;
    lastArrow(b);
    until(b,when);
    blocked(b);
    const {fatigue,damage}=d;
    assert.equal(duel.counter(b,d.dir),true);
    assert.equal(d.fatigue,fatigue);
    assert.equal(d.damage,damage);
    until(b,d=>d.phase==='open');
    return strike(b,'left');
  }
  const early = guarded(duel.pending);
  const perfect = guarded(duel.just);
  assert.ok(base<early && early<perfect);
});

test('three hits span the last guard, run and opening even after a calm flick',()=>{
  const b = cast('bass'), d = b.rodDuel;
  until(b,d=>d.elapsed===6);
  strike(b,'up');
  lastArrow(b);
  assert.ok(duel.counter(b,d.dir));
  strike(b,'right');
  assert.equal(d.hits,1);
  until(b,d=>d.phase==='run');
  strike(b,'left');
  assert.equal(d.notice.effect,'slash2');
  until(b,d=>d.phase==='open');
  strike(b,'right');
  assert.equal(d.notice.effect,'slash3');
  assert.equal(d.hits,3);
  duel.step(b);
  blocked(b);
  until(b,duel.pending);
  assert.equal(d.hits,0);
  assert.ok(duel.counter(b,d.dir));
  until(b,d=>d.phase==='open');
  strike(b,'down');
});

test('a missed guard leaves no attack during the run and a later hit reports only remaining stamina',()=>{
  const b = cast();
  lastArrow(b);
  duel.counter(b,b.rodDuel.dir==='left'?'right':'left');
  assert.equal(b.rodDuel.answer,null);
  blocked(b);
  until(b,d=>d.phase==='run' && !duel.pending(d));
  blocked(b);
  until(b,d=>d.phase==='calm' && d.elapsed===6);
  b.rodDuel.fatigue=.98;
  assert.equal(strike(b,'up'),2);
  assert.equal(b.rodDuel.fatigue,1);
  const exhausted = cast();
  until(exhausted,d=>d.elapsed===6);
  exhausted.rodDuel.fatigue=1;
  blocked(exhausted);
});

test('flicks cannot bypass the weak rod limit, vortex guards, or landing',()=>{
  for(const rod of ['bamboo','tideMaster']) {
    const b = cast('kurouzu',rod), d = b.rodDuel;
    let guards=0, breakthrough=false;
    for(let i=0;i<1800;i++) {
      if(d.weak && b.retrieval===.6 && d.phase==='open') break;
      b.reeling=d.phase==='calm'||d.phase==='open';
      if(d.phase==='finish') {
        const hp=duel.stamina(d);
        assert.equal(duel.flick(b,'right'),true);
        assert.equal(d.damage.amount,hp);
        assert.equal(duel.stamina(d),0);
        assert.equal(d.phase,'victory');
        breakthrough=true;
        blocked(b);
      }else{
        if(d.finale) blocked(b);
        if(duel.just(d)) {
          if(d.finale) guards++;
          assert.equal(duel.counter(b,d.dir),true);
          if(d.finale) blocked(b);
        }else if(d.phase==='open'&&d.hits<(d.windowKind==='risk'?2:3)&&duel.canFlick(b)) {
          assert.ok(duel.flick(b,'right'));
        }
      }
      const state=duel.step(b);
      assert.notEqual(state,'break');
      if(state==='land') break;
    }
    assert.equal(guards,rod==='bamboo'?0:5);
    assert.equal(breakthrough,rod==='tideMaster');
    assert.equal(b.retrieval,rod==='bamboo'?.6:1);
    assert.equal(d.phase,rod==='bamboo'?'open':'land');
    blocked(b);
  }
});
