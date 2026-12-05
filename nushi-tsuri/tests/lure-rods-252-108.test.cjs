const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, seed, saveKey} = require('./game-harness.cjs');

function click(w, selector) {
  const button = w.document.querySelector(selector);
  assert.ok(button && !button.disabled, selector);
  button.click();
}

test('a legacy lure rod equips the available lure and both tackle screens follow rod changes', () => {
  const app = boot({...seed(), ownedRods:['bamboo','lureRod'], selectedRod:'lureRod',
    fishingMethod:'bait', lures:{softWorm:1}, selectedLure:'silverSpoon'});
  const w = app.window, doc = w.document;
  try {
    assert.deepEqual(read(w,'[s.fishingMethod,s.selectedLure]'), ['lure','softWorm']);
    assert.equal(doc.querySelector('#bait').textContent, 'ソフトワーム');
    w.openInventory('tackle');
    assert.equal(doc.querySelector('#inventory [data-compact-group="bait"]'), null);
    assert.equal(doc.querySelector('#inventory [data-compact-group="hook"]'), null);
    assert.equal(doc.querySelector('#inventory [data-fishing-method="bait"]'), null);
    click(w,'#inventory [data-compact-group="rod"]');
    click(w,'#inventory [data-pick-rod="bamboo"]');
    assert.ok(doc.querySelector('#inventory [data-compact-group="bait"]'));
    assert.ok(doc.querySelector('#inventory [data-compact-group="hook"]'));
    w.close();
    w.cast();
    click(w,'#wait');
    click(w,'#tackle [data-cast-tackle="rod"]');
    click(w,'#tackle [data-pick-rod="lureRod"]');
    for (const category of ['bait','hook']) {
      assert.ok(doc.querySelector(`#tackle [data-cast-tackle="${category}"]`).hidden);
      assert.equal(doc.querySelector(`#tackle [data-pick-${category}]`), null);
    }
    assert.equal(doc.querySelector('#tackle [data-fishing-method="bait"]'), null);
    click(w,'#beginCast');
    assert.deepEqual(read(w,'[battle.method,battle.lure,battle.bait,battle.hook]'), ['lure','softWorm',null,null]);
    w.eval('clearInterval(timer);battle.cast=40;launchSurfaceCast();settleSurfaceCast();clearInterval(timer)');
    assert.deepEqual(read(w,'[battle.phase,s.baits.worm,s.lures.softWorm]'), ['lure',7,1]);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('the stronger rod is purchasable once, retains its own stats when changing lures and survives reload', () => {
  const app = boot({...seed(), money:98000, ownedRods:['bamboo','lureRod'], selectedRod:'bamboo',
    lures:{silverSpoon:1,softWorm:1}});
  const w = app.window;
  let saved;
  try {
    w.eval('renderSamShop();open("store")');
    click(w,'#store [data-journal-category="tackle"]');
    if(!w.document.querySelector('[data-journal-item="kuroshioLure"]'))click(w,'[data-journal-page="1"]');
    click(w,'[data-journal-item="kuroshioLure"]');
    click(w,'[data-journal-buy]');click(w,'[data-journal-buy]');
    assert.deepEqual(read(w,'[s.selectedRod,s.fishingMethod,s.money,s.rodCopies.kuroshioLure]'), ['kuroshioLure','lure',0,1]);
    assert.equal(w.buySamRod('kuroshioLure'), false);
    w.close();
    w.cast();
    click(w,'#wait');
    click(w,'#tackle [data-cast-tackle="method"]');
    click(w,'#tackle [data-pick-lure="softWorm"]');
    click(w,'#beginCast');
    assert.deepEqual(read(w,'[battle.rod,battle.equipment.power,battle.equipment.control,battle.equipment.strength,battle.lure]'),
      ['kuroshioLure',35,1.85,4.4,'softWorm']);
    saved = JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
  const resumed = boot(saved);
  try {
    assert.deepEqual(read(resumed.window,'[s.selectedRod,s.selectedLure,s.fishingMethod,s.rodCopies.kuroshioLure]'),
      ['kuroshioLure','softWorm','lure',1]);
    assert.deepEqual(resumed.errors,[]);
  } finally { resumed.dispose(); }
});

test('a lure rod with no usable lure cannot cast bait, while practice supplies its own tackle', () => {
  const app = boot({...seed(), ownedRods:['bamboo','kuroshioLure'], selectedRod:'kuroshioLure',
    fishingMethod:'bait', lures:{starMinnow:1}});
  const w = app.window;
  try {
    assert.equal(w.document.querySelector('#bait').textContent, 'ルアー未装備');
    w.cast();
    assert.equal(w.beginFishing(),false);
    assert.match(w.document.querySelector('#battleMsg').textContent,/ルアー/);
    assert.deepEqual(read(w,'[battle.phase,s.baits.worm,s.fishingMethod]'), ['prep',7,'lure']);
    w.cancelFishingPreparation();
    w.openPracticePond();
    w.beginFishing();
    assert.deepEqual(read(w,'[battle.rod,battle.method,battle.bait,battle.hook,battle.lure]'),
      ['bamboo','bait','paste','medium',null]);
    w.eval('clearInterval(timer);battle.cast=40;launchSurfaceCast();settleSurfaceCast();clearInterval(timer)');
    assert.deepEqual(read(w,'[battle.phase,s.selectedRod,s.fishingMethod,s.baits.worm]'), ['wait','kuroshioLure','lure',7]);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});
