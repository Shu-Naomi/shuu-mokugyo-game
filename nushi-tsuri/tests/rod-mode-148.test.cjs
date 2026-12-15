const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');

test('previewing the rod controls in the bag does not switch modes until equipped', () => {
  const app = boot({...seed(), fightMode:'nushi'}), w = app.window;
  try {
    w.eval('openInventory("tackle");renderTackle()');
    w.document.querySelector('[data-compact-group="fight"]').click();
    const button = w.document.querySelector('#inventory [data-fight-mode="rod"]');
    const row = button.closest('.compact-product');
    row.querySelector('[data-compact-select]').click();
    const preview = row.querySelector('.compact-selection-description').textContent;
    assert.match(preview, /矢印.*↓.*↑.*B.*連続成功/);
    assert.doesNotMatch(preview, /顔を振って/);
    assert.equal(read(w, 's.fightMode'), 'nushi');
    button.click();
    assert.equal(JSON.parse(w.localStorage.getItem(saveKey)).fightMode, 'rod');
    assert.match(w.document.querySelector('#inventoryTackleSummary').textContent, /竿さばき/);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('selecting the third mode in tackle setup persists through casting, catching and reloading', () => {
  const app = boot({...seed(), hp:100, caught:{}, sizeRecords:{}, x:123, y:92, direction:'up'}), w = app.window;
  try {
    assert.equal(read(w,'s.fightMode'), 'gauge');
    w.eval('cast();open("tackle");renderTackle();setCastTackleCategory("fight")');
    w.document.querySelector('#castFightOptions [data-fight-mode="rod"]').click();
    assert.equal(w.document.querySelector('#castFightOptions [aria-pressed="true"]').dataset.fightMode, 'rod');
    assert.match(w.document.querySelector('#tackle .journal-cast-help p').textContent, /Aで巻く.*矢印.*↓.*↑.*B.*連続成功/);
    w.eval('beginFishing();battle.cast=95;Math.random=()=>.3;launchSurfaceCast();clearTimeout(castLandingTimer)');
    assert.equal(read(w,'battle.fightMode'), 'rod');
    const id = read(w, 'battle.f.id');
    w.eval('caught();save()');
    assert.deepEqual(app.errors, []);
    const reloaded = boot(JSON.parse(w.localStorage.getItem(saveKey)));
    try {
      const win = reloaded.window;
      assert.equal(read(win,'s.fightMode'), 'rod');
      win.eval(`fishdexSelectedId=${JSON.stringify(id)};open("record")`);
      for (const key of ['first','best']) {
        assert.equal(read(win, `s.catchMemories[fishdexSelectedId].${key}.fightMode`), 'rod');
        assert.match(win.document.querySelector(`[data-catch-memory="${key}"]`).textContent, /竿さばき/);
      }
      assert.deepEqual(reloaded.errors, []);
    } finally { reloaded.dispose(); }
  } finally { app.dispose(); }
});
