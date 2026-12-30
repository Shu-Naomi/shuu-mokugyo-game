'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, seed, saveKey} = require('./game-harness.cjs');
const current = require('./fixtures/current-game-scripts.cjs');
const regional = current.load('regional-nushi');
const previousRegional = require('../regional-nushi-252-142.js');

// v252-171 used distinct orders for the fish array and the numbered guide.
// Keep the old pairs here so reordering either one fails the regression.
const original = `
  moroko:1 funa:2 koi:3 aji:4 ayu:5 yamame:6 namazu:7 unagi:8
  bass:9 kurodai:10 kasago:11 suzuki:12 hirame:13 nushi:14 bora:15 mebaru:16
  nijimasu:17 shirogisu:18 ainame:19 madai:20 kurouzu:107 streamNushi:21 coastNushi:22 caveNushi:23
  starNushi:24 hoshikagami:75 iwana:25 amago:26 kajika:27 wakasagi:28 dojo:29 isaki:30
  ugui:31 oikawa:32 kawahagi:33 tanago:34 motsugo:35 medaka:36 kamatsuka:37 nigoi:38
  raigyo:39 kawamutsu:40 herabuna:41 himemasu:42 mahaze:43 sayori:44 masaba:45 gigi:46
  bluegill:47 aburahaya:48 magochi:49 oyanirami:50 akakamasu:51 ishidai:52 kawayoshinobori:53 utsubo:54
  buri:55 hiramasa:56 kanpachi:57 shimaaji:58 ishigakidai:59 akahata:60 donko:61 takabe:62
  kuromejina:63 houraihimeji:64 browntrout:65 laketrout:66 kijihata:68 umazurahagi:69 akaza:70 kokuchibasu:71
  juzukakehaze:72 nishikigoi:73 mejina:74 aouo:76 sougyo:77 maanago:78 gonzui:79 itou:80
  tenagaebi:81 zarigani:82 katsuo:83 suma:84 kihada:85 binnaga:86 aosame:87 yoshikirizame:88
  shiira:89 oomejirozame:90 akame:91 harisenbon:92 kanehira:93 hasu:94 biwamasu:95 biwakoounamazu:96
  tobiuo:97 tachiuo:98 minokasago:99 matsukasauo:100 itachizame:101 onagazame:102 torafuzame:103 shumokuzame:104
  nishiondenzame:105 hoojirozame:106 shiokakure:67
`.trim().split(/\s+/).map(pair => {
  const [id, number] = pair.split(':');
  return [id, Number(number)];
});

const additions = [
  ['nekozame',        'offshore-west-shallow',       'night',   'large',  'shell crab shrimp smallShrimp'],
  ['mitsukurizame',   'offshore-west-deep',          'night',   'large',  'liveMinnow shrimp'],
  ['tsukibai',        'mountain-highPond-deep',      'night',   'large',  'liveMinnow worm'],
  ['hanagoromo',      'mountain-wetPond-mid',        'morning', 'large',  'paste river'],
  ['inahomori',       'mountain-canalBackwater-mid', 'evening', 'large',  'worm river'],
  ['nattereri',       'mountain-highMarsh-mid',      'evening', 'medium', 'liveMinnow smallShrimp'],
  ['kawabatamoroko',  'mountain-highMarsh-shallow',  'morning', 'micro',  'paste river'],
  ['hariyo',          'mountain-highPond-shallow',   'morning', 'micro',  'river worm'],
  ['hotokedojo',      'mountain-pond-shallow',       'day',     'small',  'worm river'],
];
const baits = 'worm river paste corn shrimp liveMinnow grasshopper smallShrimp shell crab star nushiSecret'.split(' ');

test('previous regional progress still counts and the three new bosses respect water, period and practice', () => {
  assert.deepEqual(regional.ordinary, previousRegional.ordinary);
  for (const [area, ids] of Object.entries(regional.ordinary)) {
    const caught = Object.fromEntries(ids.map(id => [id, 1]));
    const state = {regionalCaught: {[area]: caught}, regionalCatchVersion: 1};
    assert.equal(regional.complete(state, area), true);
    delete caught[ids[0]];
    assert.equal(regional.complete(state, area), false);
  }
  for (const [id, spot, active] of additions.slice(2, 5)) {
    assert.ok(regional.legendary(id));
    for (const time of ['morning', 'day', 'evening', 'night']) {
      assert.equal(regional.candidates({}, spot, time)[id] > 0, time === active, id + ' at ' + time);
      assert.equal(regional.candidates({}, spot, time, true)[id], undefined);
      assert.equal(regional.candidates({}, 'lake-mid', time)[id], undefined);
    }
  }
});

test('old IDs, guide numbers and catch records survive a catch and reload for all nine additions', () => {
  const legacy = {...seed(), hp: 100, maxHp: 100, caught: Object.fromEntries(original.map(([id,n]) => [id, n]))};
  const app = boot(legacy), w = app.window;
  let saved;
  try {
    const rows = read(w, 'fish.map(f => [f.id, fishEncyclopediaData[f.id].number])');
    assert.equal(original.length, 107);
    assert.deepEqual(rows.slice(0, original.length), original);
    assert.deepEqual(rows.slice(107,116), additions.map(([id],i) => [id, 108 + i]));
    assert.equal(new Set(rows.map(([id]) => id)).size, rows.length);
    assert.equal(new Set(rows.map(([,n]) => n)).size, rows.length);
    w.eval(`s.equipment.hands = '';`);
    assert.match(w.eval(`resolveCatchHazard(fish.find(f => f.id === 'nattereri'))`), /歯で16ダメージ/);
    assert.equal(read(w, 's.hp'), 84);
    w.eval(`s.ownedHands.push('gloves'); s.equipment.hands = 'gloves';`);
    assert.match(w.eval(`resolveCatchHazard(fish.find(f => f.id === 'nattereri'))`), /釣り手袋で歯を防いだ/);
    assert.equal(read(w, 's.hp'), 84);
    for (const [id, spot, period, hook, foods] of additions) {
      const diet = foods.split(' ');
      w.catchTest = {id, spot, period, hook, baits, bait: diet[0]};
      const offered = read(w, `(() => {
        const {id, spot, period, hook, baits} = catchTest;
        const water = fishingSpotById(spot);
        const distance = {deep: 95, mid: 55, shallow: 15}[spot.split('-').at(-1)];
        return {
          spot: water.id, diet: fishEncyclopediaData[id].baits,
          bites: baits.filter(food => fishingCandidates(distance, water, period, food, hook)
            .some(entry => entry.fish.id === id && Number.isFinite(entry.weight) && entry.weight > 0))
        };
      })()`);
      assert.equal(offered.spot, spot, id);
      assert.deepEqual(offered.diet.slice().sort(), diet.slice().sort(), id);
      assert.deepEqual(offered.bites.sort(), diet.slice().sort(), id);
      w.eval(`{
        const {id, spot, bait, hook} = catchTest;
        const f = fish.find(row => row.id === id);
        const sea = spot.startsWith('offshore-');
        const specimen = rollFishSpecimen(f, () => .5, hook);
        battle = {phase:'fight', f, spot, bait, hook, method:'bait', fightMode:'gauge',
          rod:sea ? 'tideMaster' : 'starGazer', castLocale:sea ? ShuOffshore.localeFor('west') : 'lake', specimen};
        caught(); caught(); hideCatchCard();
      }`);
      assert.equal(read(w, 's.caught[catchTest.id]'), 1, id);
    }
    w.eval('save()');
    saved = JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(app.errors, []);
  } finally {app.dispose();}
  const resumed = boot(saved);
  try {
    const state = read(resumed.window, '({caught:s.caught, records:s.fishCatchRecords, sizes:s.sizeRecords})');
    for (const [id, number] of original) assert.equal(state.caught[id], number, id);
    for (const [id, spot] of additions) {
      assert.equal(state.caught[id], 1, id);
      assert.equal(state.records[id].last.spotId, spot, id);
      assert.ok(state.sizes[id].hundredths > 0, id);
      assert.deepEqual(state.sizes[id], saved.sizeRecords[id], id);
      assert.deepEqual(state.records[id], saved.fishCatchRecords[id], id);
    }
    assert.deepEqual(resumed.errors, []);
  } finally {resumed.dispose();}
});
