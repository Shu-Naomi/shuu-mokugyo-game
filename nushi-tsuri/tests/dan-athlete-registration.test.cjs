const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, saveKey} = require('./game-harness.cjs');
const {fixture, day} = require('./aquarium-identity-fixture.cjs');

function openDan(w) {
  let context;
  w.ShuVillageFishRace = {open(host, api) { context = api; return {stop() {}}; }};
  w.eval('openVillageFishGame("race")');
  assert.ok(context);
  return context;
}

test('Dan registers a specific resident and persists at most one practice per individual per day', () => {
  const original = fixture();
  original.villageFishGames = {raceBests:[{uid:'pet-23', species:'isaki', course:'水草の門', timeCs:1444}]};
  const app = boot(original), w = app.window;
  let saved;
  try {
    const dan = openDan(w);
    assert.equal(dan.entrants().length, 0);
    assert.equal(dan.getRaceBest('pet-23','水草の門'), 1444);
    assert.equal(dan.registerAthlete('rental-funa').ok, false);
    assert.equal(dan.trainAthlete('pet-23','pace').ok, false);
    w.eval('saveSuppressed=true');
    assert.equal(dan.registerAthlete('pet-23').ok, false);
    assert.equal(dan.entrants().length, 0);
    w.eval('saveSuppressed=false');
    assert.equal(dan.registerAthlete('pet-23').ok, true);
    assert.equal(dan.registerAthlete('pet-23').ok, false);
    assert.equal(dan.registerAthlete('pet-32').ok, true);
    assert.equal(dan.entrants().length, 2);
    w.eval('saveSuppressed=true');
    assert.equal(dan.trainAthlete('pet-23','obstacle').ok, false);
    assert.equal(dan.entrants()[0].trainedToday, false);
    w.eval('saveSuppressed=false');
    assert.equal(dan.trainAthlete('pet-23','constructor').ok, false);
    assert.equal(dan.trainAthlete('pet-23','obstacle').ok, true);
    assert.equal(dan.trainAthlete('pet-23','dash').ok, false);
    assert.equal(dan.trainAthlete('pet-32','pace').ok, true);
    assert.equal(dan.entrants()[0].lesson.obstacle, 1);
    assert.equal(dan.entrants()[1].lesson.obstacle, 0);
    assert.equal(dan.entrants()[1].lesson.pace, 1);
    assert.equal(dan.getRaceBest('pet-23','水草の門'), 1444);
    assert.equal(read(w, 's.money'), original.money);
    saved = JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }

  const resumed = boot(saved), rw = resumed.window;
  try {
    const dan = openDan(rw);
    assert.equal(dan.trainAthlete('pet-23','pace').ok, false);
    assert.equal(rw.eval(`ShuPetLife.boardFish(s,'pet-23',petCatalog,${day}).ok`), true);
    assert.equal(dan.entrants().some(f=>f.uid==='pet-23'), false);
    assert.equal(dan.trainAthlete('pet-23','dash').ok, false);
    assert.equal(rw.eval(`ShuPetLife.withdrawFish(s,'pet-23',1,petCatalog,${day}).ok`), true);
    assert.equal(dan.entrants().find(f=>f.uid==='pet-23').lesson.obstacle, 1);
    for (let level=2; level<=5; level++) {
      rw.eval('s.gameMinutes+=1440');
      assert.equal(dan.trainAthlete('pet-23','obstacle').ok, true);
    }
    rw.eval('s.gameMinutes+=1440');
    assert.equal(dan.trainAthlete('pet-23','obstacle').ok, false);
    assert.equal(dan.trainAthlete('pet-23','dash').ok, true);
    assert.equal(rw.eval(`ShuPetLife.rehome(s,'pet-23',petCatalog,${day+5}).ok`), true);
    assert.equal(dan.entrants().some(f=>f.uid==='pet-23'), false);
    assert.equal(dan.registerAthlete('pet-33').ok, true);
    assert.equal(dan.entrants().find(f=>f.uid==='pet-33').lesson.obstacle, 0);
    assert.deepEqual(resumed.errors, []);
  } finally { resumed.dispose(); }
});
