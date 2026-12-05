const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, saveKey} = require('./game-harness.cjs');
const {fixture} = require('./aquarium-identity-fixture.cjs');

const species = ['funa', 'koi', 'yamame', 'medaka', 'moroko', 'isaki', 'madai', 'nushi'];
const first = {hundredths:2150,gameMinutes:500,spotId:'lake-shallow',castLocale:'lake',rodId:'bamboo',
  baitId:'worm',hookId:'small',method:'bait',fightMode:'gauge',weatherId:'sunny',dogId:'shuu'};

function click(document, selector) {
  const button = document.querySelector(selector);
  assert.ok(button, selector);
  assert.equal(button.disabled, false, selector);
  button.click();
}

test('home aquarium pages species and preserves the exact measured specimen selected for display', () => {
  const initial = fixture();
  initial.caught = Object.fromEntries(species.map(id => [id, id === 'funa' ? 3 : 1]));
  initial.catchMemories = {funa:{first, best:{...first,hundredths:4999,gameMinutes:2960}}};
  initial.sizeRecords = {funa:{hundredths:4999,tierId:'giant'}};
  const app = boot(initial), {window} = app, {document} = window;
  try {
    window.eval('Object.assign(playerHomeState,{area:"interior",transitioning:false});renderAquariumControls();open("aquariumModal");');
    click(document, '[data-aq-kind="fresh"]');
    assert.equal(document.querySelectorAll('[data-aq-species]').length, 4);
    click(document, '[data-aq-page="next"]');
    assert.equal(document.querySelectorAll('[data-aq-species]').length, 2);
    click(document, '[data-aq-kind="legend"]');
    assert.equal(document.querySelector('[data-aq-species]').dataset.aqSpecies, 'nushi');
    assert.equal(read(window,'s.homeAquariumFishId'), null);
    const selector = document.querySelector('#aquariumFishSelect');
    const measured = [...selector.options].find(option => option.text.includes('49.99cm'));
    assert.ok(measured);
    selector.value = measured.value;
    selector.dispatchEvent(new window.Event('change'));
    assert.equal(document.querySelector('[data-aq-species="funa"]').getAttribute('aria-pressed'), 'true');
    assert.ok([...selector.options].filter(option => !option.hidden).every(option => option.text.startsWith('フナ')));
    click(document, '#aquariumPlaceFish');
    const saved = JSON.parse(window.localStorage.getItem(saveKey));
    assert.equal(saved.homeAquariumSpecimen.length, 4999);
    assert.equal(saved.homeAquariumSpecimen.uid, measured.dataset.uid);
    assert.match(document.querySelector('[data-aq-species="funa"]').textContent,/展示中/);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

test('the notebook pages recorded species, including absent fish, without changing the selected resident', () => {
  const initial = fixture();
  initial.petNotebook = {version:1, receivedDay:180, source:'existing', announced:true,
    species:species.slice(0,-1).map(id => ({id,firstRecordedDay:180}))};
  const app = boot(initial), {window} = app, {document} = window;
  try {
    window.eval('petUi.open("aquarium")');
    click(document, '.aq-journal-heading [data-pet-action="notebook"]');
    click(document, '[data-aq-note-filter="fresh"]');
    assert.equal(document.querySelectorAll('[data-notebook-species]').length, 4);
    assert.ok(document.querySelector('[data-notebook-species] [data-pet-preview]'));
    click(document, '[data-aq-note-page="1"]');
    assert.equal(document.querySelector('[data-notebook-species]').dataset.notebookSpecies, 'moroko');
    assert.match(document.querySelector('.pet-notebook-empty').textContent,/ページ.*残って/);
    click(document, '[data-aq-note-filter="sea"]');
    click(document, '[data-notebook-species="isaki"]');
    click(document, '[data-notebook-fish="pet-34"]');
    assert.match(document.querySelector('.pet-notebook-specimen').textContent,/性別不明/);
    click(document, '[data-pet-action="notebook-back"]');
    assert.equal(read(window, 's.petLife.selected'), initial.petLife.selected);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});
