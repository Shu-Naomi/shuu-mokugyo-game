const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read} = require('./game-harness.cjs');

test('bag care uses the named dog, native treat effects and the toy minigame with daily limits', () => {
  const app = boot({...seed(), dog:'shuu', dogTreats:{samBiscuit:2}, ownedDogToys:['rubberBall'],
    journalItemFavorites:['dog:samBiscuit']});
  const w = app.window, doc = w.document;
  const openCategory = id => {
    w.openInventory('items');
    doc.querySelector(`[data-inventory-category="${id}"]`).click();
  };
  const use = id => doc.querySelector(`#inventory [data-bag-care="${id}"]`);
  try {
    openCategory('dogTreats');
    assert.match(doc.querySelector('.journal-bag-path').textContent, /シュウ/);
    const treat = use('samBiscuit'), row = treat.closest('.compact-product');
    assert.equal(row.querySelector('.journal-bookmark').textContent, 'お気に入り');
    row.querySelector('[data-compact-select]').click();
    assert.equal(read(w,'s.dogTreats.samBiscuit'), 2);
    assert.equal(treat.dataset.journalDirect, 'あげる');
    treat.click();
    assert.equal(doc.querySelector('.modal.open').id, 'dogCare');
    assert.equal(read(w,'dogCareScene.mode'), 'treat');
    assert.equal(read(w,'s.dogTreats.samBiscuit'), 1);
    w.close();
    openCategory('dogTreats');
    assert.equal(use('samBiscuit').disabled, true);
    use('samBiscuit').click();
    assert.equal(read(w,'s.dogTreats.samBiscuit'), 1);
    doc.querySelector('[data-inventory-category="dogToys"]').click();
    use('rubberBall').click();
    assert.equal(doc.querySelector('.modal.open').id, 'dogCare');
    assert.equal(read(w,'dogCatchGame.dogId'), 'shuu');
    w.close();
    openCategory('dogToys');
    assert.equal(use('rubberBall').disabled, true);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
