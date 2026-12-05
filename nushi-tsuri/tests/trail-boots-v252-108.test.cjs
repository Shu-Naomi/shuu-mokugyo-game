'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, saveKey, seed} = require('./game-harness.cjs');

test('Sam sells one pair, equips it, and the bag remembers both footwear choices after reloading', () => {
  const app = boot({...seed(), money: 3100});
  let purchased;
  try {
    const w = app.window, q = selector => w.document.querySelector(selector);
    assert.equal(read(w, 's.equipment.feet'), null);
    assert.equal(w.equipFootwear('trailBoots'), false);
    w.eval('renderSamShop(); open("store")');
    q('[data-journal-category="wear"]').click();
    q('[data-journal-group="feet"]').click();
    q('[data-journal-item="trailBoots"]').click();
    assert.equal(read(w, 's.money'), 3100);
    q('[data-journal-buy]').click();
    assert.equal(read(w, 's.money'), 100);
    assert.equal(read(w, 's.equipment.feet'), 'trailBoots');
    assert.equal(w.buyTrailBoots(), false);
    assert.equal(q('[data-journal-buy]').disabled, true);
    purchased = JSON.parse(w.localStorage.getItem(saveKey));
    assert.equal(purchased.money, 100);
    assert.equal(purchased.ownedTrailBoots, true);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }

  const restored = boot(purchased);
  let removed;
  try {
    const w = restored.window, q = selector => w.document.querySelector(selector);
    assert.equal(w.trailBootsActive(), true);
    w.openInventory('equipment');
    q('[data-compact-group="feet"]').click();
    q('[data-equip-feet=""]').click();
    assert.equal(w.trailBootsActive(), false);
    assert.equal(q('#equipmentFeet').textContent, 'いつもの靴');
    removed = JSON.parse(w.localStorage.getItem(saveKey));
    q('[data-equip-feet="trailBoots"]').click();
    assert.equal(w.trailBootsActive(), true);
    assert.deepEqual(restored.errors, []);
  } finally { restored.dispose(); }

  const normalShoes = boot(removed);
  try {
    assert.equal(normalShoes.window.trailBootsActive(), false);
    assert.equal(read(normalShoes.window,'s.ownedTrailBoots'), true);
  } finally { normalShoes.dispose(); }
});

test('walking pad keeps the same tap stride and repeats twice as often on foot as in ordinary shoes or a boat', () => {
  const app = boot({...seed(), money: 2999});
  try {
    const w = app.window;
    assert.equal(w.buyTrailBoots(), false);
    assert.equal(read(w, 's.money'), 2999);
    const button = w.document.querySelector('[data-move="right"]');
    const event = {target:button,currentTarget:button,pointerId:1,button:0,preventDefault(){}};
    let steps = 0, next;
    w.move = () => { steps++; };
    w.setTimeout = (fn, delay) => { next = {fn, delay}; return 123; };
    for (const [feet, boat, delay] of [[null, false, 360], ['trailBoots', false, 180], ['trailBoots', true, 360]]) {
      w.eval(`s.ownedTrailBoots=true;s.equipment.feet=${JSON.stringify(feet)};s.boatActive=${boat}`);
      const before = steps;
      button.onpointerdown(event);
      assert.equal(steps, before + 1);
      assert.equal(next.delay, delay);
      next.fn();
      assert.equal(steps, before + 2);
      assert.equal(next.delay, delay);
      button.onpointerup(event);
      assert.equal(read(w,'moveHoldInterval'), 0);
    }
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('held arrow keys take checked steps along the stream bridge and stop at the water', () => {
  const app = boot({...seed(), mapRegion:'stream', x:112, y:72, ownedTrailBoots:true, equipment:{feet:'trailBoots'}});
  try {
    const w = app.window;
    const key = (key, repeat) => w.dispatchEvent(new w.KeyboardEvent('keydown',{key,repeat,bubbles:true}));
    key('ArrowRight', false);
    assert.deepEqual(read(w,'[s.x,s.y]'), [116,72]);
    key('ArrowRight', true);
    assert.deepEqual(read(w,'[s.x,s.y]'), [124,72]);
    w.eval('s.x=112;s.y=72');
    for(let i=0;i<5;i++)key('ArrowUp', true);
    const edge = read(w,'[s.x,s.y]');
    assert.equal(w.eval('isWalkableWorld(s.x,s.y)'), true);
    assert.ok(edge[1] > 40);
    key('ArrowUp', true);
    assert.deepEqual(read(w,'[s.x,s.y]'), edge);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
