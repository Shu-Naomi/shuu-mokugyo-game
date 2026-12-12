const {test} = require('node:test');
const assert = require('node:assert/strict');
const M = require('../river-motion-252-124.js');

test('travel, acceleration and glide use elapsed seconds, independently of display Hz', () => {
  function timeline(hz) {
    const s = M.create();
    let last = M.advance(s, 0, {speed: 0});
    const samples = [];
    for (const speed of [0, 1.4, .56, .83, .07]) {
      for (let frame = 0; frame < hz; frame++) {
        const p = M.advance(s, 1 / hz, {speed});
        assert.ok(p.phase > last.phase && p.phase - last.phase < 21 / hz);
        assert.ok(Math.abs(p.drive - last.drive) < 14 / hz);
        last = p;
      }
      samples.push(last);
    }
    return samples;
  }
  const at60 = timeline(60);
  for (const hz of [10, 20, 30, 120]) assert.deepEqual(timeline(hz), at60);
  const [rest, sprint, glide, cruise, stop] = at60;
  assert.ok(sprint.drive > cruise.drive && cruise.drive > glide.drive && glide.drive > rest.drive);
  assert.ok(sprint.phase - rest.phase > cruise.phase - glide.phase);
  assert.ok(stop.brake > .3 && stop.drive < .1);
});

test('the same position calls for different corrective strokes in a stream and still water', () => {
  const tank = M.create(), stream = M.create();
  const corrections = [];
  for (let i = 0; i < 120; i++) {
    const rest = M.advance(tank, 1 / 60, {speed: 0});
    const hold = M.advance(stream, 1 / 60, {speed: 0, current: .62});
    assert.equal(hold.mode, 'hold');
    assert.ok(hold.drive > rest.drive && hold.brake > rest.brake);
    corrections.push(hold.drive);
  }
  assert.ok(Math.max(...corrections) > 3 * Math.min(...corrections));
  assert.ok(stream.finPhase > tank.finPhase && tank.finPhase > tank.phase);
});

test('turn effort follows yaw rate, releases into a counterbend, then straightens', () => {
  for (const sign of [1, -1]) {
    const s = M.create(), end = sign > 0 ? 6 : 0;
    M.advance(s, 0, {heading: 6 - end});
    const mid = M.advance(s, .6, {heading: 3});
    const exit = M.advance(s, .6, {heading: end});
    const relax = M.advance(s, .22, {heading: end});
    const straight = M.advance(s, 1, {heading: end});
    assert.equal(mid.mode, 'turn');
    assert.ok(sign * exit.turn > .7 && sign * relax.turn < -.04);
    assert.ok(Math.abs(straight.turn) < .01);
  }
});

test('hook load, pulsed head shake and fatigue keep the same continuous stroke clock', () => {
  const s = M.create(), loaded = M.advance(s, .3, {mode: 'hook'});
  const shake = Array.from({length: 30}, () => M.advance(s, 1 / 60, {mode: 'shake'}));
  const tired = M.advance(s, 1.5, {mode: 'tired'});
  assert.ok(Math.abs(loaded.brace) > .1 && loaded.shake === 0);
  assert.ok(Math.min(...shake.map(p => p.shake)) < -.5 && Math.max(...shake.map(p => p.shake)) > .5);
  assert.ok(tired.drive < loaded.drive / 2 && Math.abs(tired.shake) < .01 && tired.fatigue > .8);
  assert.ok(loaded.phase < shake[0].phase && shake.at(-1).phase < tired.phase);
});

test('all nine export modes are deterministic, independent of live clocks and reversible scrubbing', () => {
  for (const mode of ['hold', 'slow', 'cruise', 'burst', 'glide', 'turn', 'hook', 'shake', 'tired']) {
    const read = t => M.sample('iwana', mode, t, 3);
    const later = read(1.1);
    assert.equal(read(0).mode, mode);
    assert.deepEqual(later, read(1.1));
    assert.ok(Math.abs(read(1.101).phase - later.phase) < .022);
  }
  const s = M.create();
  const still = M.advance(s, 1, {reduced: true, speed: 2});
  assert.deepEqual(M.advance(s, 1, {reduced: true, speed: 0}), still);
  const live = M.advance(s, .1, {speed: 1});
  assert.ok(Number.isFinite(live.phase) && live.phase > still.phase);
  assert.deepEqual(M.advance(s, 0, {speed: 2}), live);
});
