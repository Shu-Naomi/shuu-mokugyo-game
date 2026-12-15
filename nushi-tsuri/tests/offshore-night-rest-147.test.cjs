'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');
const island = require('./fixtures/current-game-scripts.cjs').load('offshore-island');

test('Tatsu hints at the night encounter before charging for the trip', () => {
  const app = boot({...seed(), ...island.harbor, money: 300});
  try {
    const w = app.window;
    w.action();
    const line = w.document.querySelector('#offshoreFerryLine').textContent;
    assert.match(line, /夜の東の潮目.*海王の竿/);
    assert.doesNotMatch(line, /黒渦/);
    assert.ok(w.document.querySelector('#offshoreFerryGo').disabled);
    assert.equal(read(w, 's.money'), 300);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('a full-health angler can cancel or wait once until 19:00, never skipping to the next night', () => {
  const app = boot({...seed(), mapRegion:island.id, ...island.rest, gameMinutes:1440 + 470, hp:100});
  try {
    const w = app.window;
    const button = name => w.document.querySelector('#offshoreRest' + name);
    const snapshot = () => read(w, '[s.hp,s.money,s.x,s.y,s.gameMinutes,s.baits]');
    const before = snapshot();
    w.action();
    assert.ok(button('Short').disabled);
    assert.equal(button('Night').disabled, false);
    button('Cancel').click();
    button('Night').click();
    assert.deepEqual(snapshot(), before);
    w.action();
    button('Night').click();
    button('Night').click();
    const expected = 1440 + 19 * 60;
    before[4] = expected;
    assert.deepEqual(snapshot(), before);
    assert.equal(JSON.parse(w.localStorage.getItem(saveKey)).gameMinutes, expected);
    w.action();
    assert.ok(button('Night').disabled);
    button('Night').click();
    assert.deepEqual(snapshot(), before);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('30 minute breaks still cap healing and cross midnight, waiting alone does not heal', () => {
  const app = boot({...seed(), mapRegion:island.id, ...island.rest, gameMinutes:18 * 60 + 59, hp:68});
  try {
    const w = app.window;
    const short = w.document.querySelector('#offshoreRestShort');
    const night = w.document.querySelector('#offshoreRestNight');
    w.action();
    night.click();
    assert.deepEqual(read(w, '[s.hp,s.gameMinutes]'), [68,1140]);
    w.eval('s.gameMinutes=23*60+50');
    w.action();
    short.click();
    short.click();
    assert.deepEqual(read(w, '[s.hp,s.gameMinutes]'), [98,1460]);
    w.action();
    assert.ok(night.disabled);
    short.click();
    assert.deepEqual(read(w, '[s.hp,s.gameMinutes]'), [100,1490]);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
