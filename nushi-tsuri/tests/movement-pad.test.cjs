'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, read } = require('./game-harness.cjs');

test('the thumb can start at rest, steer a held step, ignore a second finger and release cleanly', async () => {
  const app = boot();
  try {
    const w = app.window;
    const pad = w.document.querySelector('.dpad');
    pad.getBoundingClientRect = () => new w.DOMRect(10, 20, 100, 100);
    const steps = [];
    w.move = direction => steps.push(direction);
    function pointer(type, x, y, id = 1) {
      pad['on' + type]({
        target: pad, currentTarget: pad, clientX: x, clientY: y,
        pointerId: id, button: 0, preventDefault() {},
      });
    }
    pointer('pointerdown', 60, 70);
    assert.deepEqual(steps, []);
    pointer('pointermove', 60, 30);
    pointer('pointerdown', 20, 70, 2);
    pointer('pointerup', 20, 70, 2);
    pointer('pointermove', 100, 70);
    pointer('pointermove', 105, 70);
    assert.deepEqual(steps, ['up', 'right']);
    assert.ok(parseFloat(pad.style.getPropertyValue('--thumb-x')) > 50);
    await new Promise(resolve => setTimeout(resolve, 420));
    assert.ok(steps.length >= 3);
    assert.ok(steps.slice(2).every(step => step === 'right'));

    pointer('pointermove', 60, 70);
    assert.equal(read(w, 'moveHoldInterval'), 0);
    pointer('pointermove', 20, 70);
    assert.equal(steps.at(-1), 'left');
    pointer('pointercancel', 20, 70);
    assert.equal(read(w, 'moveHoldInterval'), 0);
    assert.equal(pad.style.getPropertyValue('--thumb-x'), '');
    const count = steps.length;
    pointer('pointermove', 60, 110);
    assert.equal(steps.length, count);
    assert.deepEqual(app.errors, []);
  } finally {
    app.dispose();
  }
});
