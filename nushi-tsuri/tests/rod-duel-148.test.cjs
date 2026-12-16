'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const scripts = require('./fixtures/current-game-scripts.cjs');
const fishing = scripts.load('fishing-duel');
const regional = scripts.load('regional-nushi');
const species = scripts.load('rod-species');
const duel = scripts.load('rod-duel');

const rods = {bamboo:{power:16,control:1}, tideMaster:{power:38,control:1.95}};
function cast(id, overrides = {}, options = {}) {
  const b = {f:{id}, mood:{}, x:42, y:50, startMeters:25, swimTick:0,
    equipment:fishing.rod({},'tideMaster',rods), ...overrides};
  duel.begin(b, {seed:42, species:species.get(id), strength:fishing.fishStrength[id],
    minimum:fishing.minStrength[id], legend:regional.legendary(id), ...options});
  return b;
}

// Advance using only clock ticks and player inputs. A stalled fight must fail the test.
function play(b, input = () => {}) {
  const d = b.rodDuel;
  for (let tick=0; tick<600; tick++) {
    if (input(d) === 'pause') return 'pause';
    const state = duel.step(b);
    if (state === 'land' || state === 'break') return state;
  }
  assert.fail(b.f.id+' stalled in '+d.phase);
}
function until(b, condition) {
  assert.equal(play(b, d=>condition(d)?'pause':null), 'pause');
}
function reel(b) {
  const d = b.rodDuel;
  b.reeling = !duel.pending(d);
  if (!b.reeling) assert.equal(duel.counter(b,d.dir),true);
}

test('all 107 fish can be landed using their advertised sequence without perfect timing', () => {
  const ids = Object.keys(fishing.fishStrength);
  assert.equal(ids.length,107);
  const arrows = {up:'↑',down:'↓',left:'←',right:'→'};
  // Replay short and extended opening sequences for each species.
  for (const id of ids) for (const seed of [42,1500]) {
    const b = cast(id,{}, {seed});
    const first = [], move=species.get(id);
    let seen=0,total=0;
    const outcome = play(b, d=>{
      if (d.cycle===1 && !d.finale && duel.pending(d)) {
        if (!seen) total=d.total;
        assert.equal(d.part,seen++,id);
        assert.equal(d.total,total,id);
        assert.ok(d.total>=move.repeat && d.total<=3,id);
        assert.ok(arrows[d.dir],id);
        if (d.part<move.repeat) {
          assert.equal(d.event,'species',id);
          assert.equal(d.name,move.name,id);
          first.push(arrows[d.dir]);
        } else assert.equal(d.event,'flurry',id);
      }
      reel(b);
    });
    assert.equal(outcome,'land',id);
    assert.equal(seen,total,id);
    assert.deepEqual(first,move.tip.match(/[↑↓←→]/g),id);
    assert.equal(b.retrieval,1,id);
    assert.equal(duel.counter(b,'feed'),false,id);
    duel.course(b);
    assert.equal(b.targetVx,0,id);
    assert.equal(b.targetVy,0,id);
  }
});

test('ignoring the cues can snap the line, while practice stays safe', () => {
  const wild = cast('starNushi',{reeling:true});
  assert.equal(play(wild),'break');
  assert.ok(wild.ten>=100);
  const practice = cast('starNushi',{practice:true,reeling:true});
  assert.equal(play(practice),'land');
  assert.ok(practice.ten<100);
});

test('a late turn can still guard after the perfect window closes', () => {
  const b=cast('bass'), d=b.rodDuel;
  until(b, d=>d.phase==='run');
  duel.course(b);
  assert.ok(b.targetVy<0 && b.mood.danger);
  assert.ok(duel.pending(d));
  assert.equal(duel.just(d),false);
  assert.ok(duel.counter(b,'up'));
  assert.equal(d.notice.kind,'good');
});

test('a perfect hook and a timed turn extend the chain, but a corrected mistake gets no perfect bonus', () => {
  const b = cast('bass',{}, {hookMs:480});
  const d = b.rodDuel;
  assert.equal(d.chain,1);
  assert.equal(cast('bass',{}, {hookMs:481}).rodDuel.chain,0);
  until(b, duel.just);
  assert.ok(duel.counter(b,'up'));
  assert.equal(d.chain,2);
  assert.equal(d.notice.kind,'perfect');
  assert.equal(duel.counter(b,'up'),false);
  const elapsed=d.elapsed;
  assert.equal(duel.step(b),'stop');
  assert.equal(d.elapsed,elapsed);
  until(b, d=>d.phase==='tell' && d.part===1);
  assert.ok(duel.counter(b,'left'));
  assert.equal(d.chain,0);
  assert.equal(d.peak,2);
  assert.equal(duel.counter(b,'up'),false);
  until(b, duel.just);
  assert.ok(duel.counter(b,'up'));
  assert.equal(d.notice.kind,'good');
  assert.equal(d.chain,1);
});

test('B pays out line and has a cooldown, a just-timed B protects distance and counts as a hit', () => {
  for (const perfect of [false,true]) {
    const b = cast('koi',{reeling:true});
    until(b,perfect?duel.just:duel.pending);
    const {ten,retrieval,rodDuel:d} = b;
    assert.ok(duel.counter(b,'feed'));
    assert.equal(d.answer,'feed');
    assert.equal(duel.counter(b,'feed'),false);
    assert.ok(b.ten<ten);
    assert.equal(d.chain,perfect?1:0);
    if (perfect) assert.equal(b.retrieval,retrieval);
    else assert.ok(b.retrieval<retrieval);
  }
});

test('missing each terrain cue applies its own penalty and feedback', () => {
  const scenarios = [
    [{waterZone:'lake'},'weed','up',/水草/],
    [{waterZone:'sea'},'reef','up',/岩/],
    [{waterZone:'river'},'rapid','left',/早瀬/],
    [{mountainType:'marsh'},'mud','up',/泥/],
    [{waterZone:'sea',offshoreType:'east',x:65},'tide','right',/潮/],
    [{waterZone:'lake',mountainType:'underground'},'dark','left',/暗がり/]
  ];
  const damage = {};
  for (const [where,terrain,dir,reason] of scenarios) {
    const b = cast('koi',where);
    assert.equal(play(b,d=>{
      if (d.event==='terrain') return 'pause';
      reel(b);
    }),'pause');
    const d = b.rodDuel;
    assert.equal(d.terrain,terrain);
    assert.equal(d.dir,dir);
    b.reeling=false;
    until(b,d=>d.phase==='run');
    const {ten,retrieval} = b, {fatigue} = d;
    until(b,d=>d.phase!=='run');
    damage[terrain]={strain:b.ten-ten,lost:retrieval-b.retrieval,rest:fatigue-d.fatigue};
    assert.equal(d.chain,0);
    assert.match(d.notice.text,reason);
  }
  for (const t of ['reef','weed']) assert.ok(damage[t].strain>damage.rapid.strain,t);
  for (const t of ['rapid','mud','tide']) assert.ok(damage[t].lost>damage.reef.lost,t);
  assert.ok(damage.dark.rest>damage.weed.rest);
});

test('an underpowered rod stops short of the vortex and lets the player release with B twice', () => {
  const b = cast('kurouzu',{equipment:fishing.rod({},'bamboo',rods)});
  assert.ok(b.rodDuel.weak);
  assert.equal(play(b,d=>{
    assert.ok(b.retrieval<=.6 && !d.finale);
    if (d.tick>=250 && d.phase==='open') return 'pause';
    reel(b);
  }),'pause');
  assert.equal(b.retrieval,.6);
  b.reeling=false;
  assert.equal(duel.counter(b,'feed'),true);
  assert.equal(duel.counter(b,'feed'),'release');
});

test('the last five metres hold until two of three vortex cues succeed in a single attempt', () => {
  const b = cast('kurouzu',{offshoreType:'east'});
  const turns = [[],[]], windows = [];
  const result = play(b,d=>{
    if (!d.finale) return reel(b);
    b.reeling=false;
    assert.ok(Math.abs((1-b.retrieval)*b.startMeters-5)<1e-8);
    assert.ok(d.attempt<=1);
    if (d.phase!=='tell') return;
    if (!d.elapsed) {
      turns[d.attempt].push(d.dir);
      if (!d.part) {
        assert.equal(d.finalHits,0);
        windows.push(d.duration);
      }
    }
    // Only one hit on the first attempt. The retry combines a turn and a perfect B.
    if (!d.part && !d.elapsed) assert.ok(duel.counter(b,d.dir));
    if (d.attempt===1 && d.part===2 && duel.just(d)) assert.ok(duel.counter(b,'feed'));
  });
  assert.equal(result,'land');
  for (const directions of turns) {
    assert.equal(directions.length,3);
    assert.equal(new Set(directions).size,3);
    assert.ok(directions.every(dir=>['left','right','up','down'].includes(dir)));
  }
  assert.ok(windows[1]>windows[0]);
  assert.ok(b.rodDuel.vortexCleared);
});
