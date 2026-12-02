const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, read, seed, saveKey} = require('./game-harness.cjs');
const {runFight} = require('./nushi-playability-v228.cjs');
const {total} = require('./fixtures/fish-roster-counts.cjs');
const reef = require('../offshore-island.js');

test('葦の沼の旧記録を保ち、夜の星鏡と磯のメジナを別々に狙える', () => {
  const spot = 'mountain-marsh-shallow';
  const app = boot({...seed(), caught:{nigoi:3}, fishCatchRecords:{nigoi:{last:{spotId:spot,rodId:'bamboo',baitId:'worm'}}}});
  try {
    const w = app.window;
    assert.equal(read(w, 's.caught.nigoi'), 3);
    assert.equal(read(w, 's.fishCatchRecords.nigoi.last.spotId'), spot);
    assert.deepEqual(read(w, "['nigoi','nishikigoi','mejina','hoshikagami'].map(id=>fishEncyclopediaData[id].number)"), [38,73,74,75]);
    for (const [id, water, legendary, ordinarySpots] of [
      ['nishikigoi','淡水',false,[spot]],
      ['mejina','海水',false,['offshore-west-shallow','offshore-west-mid']],
      ['hoshikagami','淡水',true,[]],
    ]) {
      const key = JSON.stringify(id);
      assert.deepEqual(read(w,'petCatalog.filter(f=>f.id==='+key+').map(f=>[f.waterLabel,f.legendary])'), [[water,legendary]]);
      assert.deepEqual(read(w,'fishingSpots.filter(p=>p.weights['+key+']>0).map(p=>p.id)'), ordinarySpots);
      const art = w.ShuFishAdditions.art[id];
      assert.equal(art.asset, `assets/fish-${id}.png`);
      assert.equal(art.boxes.length, 8);
      assert.equal(new Set(art.boxes.map(box=>box.join(','))).size, 8);
    }
    assert.deepEqual(read(w,"fishingSpots.filter(p=>ShuRegional.candidates(s,p.id,'night').hoshikagami>0).map(p=>p.id)"), [spot]);
    const numbers = read(w, 'fish.map(f=>fishEncyclopediaData[f.id].number)');
    assert.equal(numbers.length, total);
    assert.equal(new Set(numbers).size, total, 'every catalogue entry keeps its own number');
    const regional = w.ShuRegional;
    for (const period of ['dawn', 'morning', 'day', 'evening']) {
      assert.equal(regional.candidates({}, spot, period).hoshikagami, undefined);
    }
    assert.equal(regional.candidates({}, spot, 'night', true).hoshikagami, undefined);
    assert.equal(regional.finalReady({caught:{streamNushi:1,coastNushi:1,caveNushi:1}}), true);
    assert.equal(regional.finalReady({caught:{streamNushi:1,coastNushi:1,hoshikagami:1}}), false);
    const candidates = (spotId, period, bait, hook) => read(w,
      'fishingCandidates(20,fishingSpotById('+JSON.stringify(spotId)+'),'+
      [period,bait,hook].map(v=>JSON.stringify(v)).join(',')+').filter(v=>v.weight>0).map(v=>v.fish.id)');
    const day = candidates(spot,'day','paste','medium');
    assert.ok(day.includes('nigoi') && day.includes('nishikigoi'));
    assert.ok(!day.includes('hoshikagami') && !day.includes('mejina'));
    assert.ok(candidates(spot,'night','paste','large').includes('hoshikagami'));
    const reefFish = candidates('offshore-west-mid','day','smallShrimp','medium');
    assert.ok(reefFish.includes('kuromejina') && reefFish.includes('mejina'));
    assert.ok(!reefFish.includes('nishikigoi'));
    for (const {id,bait,hook} of trips) {
      const weight = w.ShuTackle.weight(id,bait,hook);
      assert.ok(weight > w.ShuTackle.weight(id,'grasshopper',hook), `${id} preferred bait`);
      assert.ok(weight > w.ShuTackle.weight(id,bait,'small'), `${id} recommended hook`);
      assert.equal(w.ShuTackle.weight(id,'nushiSecret','large'),0);
    }
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

const marshBank = {mapRegion:'stream',x:172,y:100,direction:'right'};
const trips = [
  {id:'nishikigoi',spot:'mountain-marsh-shallow',bank:marshBank,minutes:720,bait:'paste',hook:'medium',rod:'clearStream'},
  {id:'hoshikagami',spot:'mountain-marsh-shallow',bank:marshBank,minutes:1320,bait:'paste',hook:'large',rod:'shoreReed'},
  {id:'mejina',spot:'offshore-west-mid',bank:{mapRegion:reef.id,...reef.fishingPoints.find(p=>p.id==='west')},minutes:720,bait:'smallShrimp',hook:'medium',rod:'shoreReed'},
];
for (const trip of trips) for (const mode of ['gauge','nushi']) {
  test(`${trip.id} can be caught without a rumor and kept across reload using ${mode}`, () => {
    let saved;
    const result = runFight({
      id:trip.id, mode, regionalTrip:trip, rod:trip.rod, delayMs:350, gaugeThreshold:42, gaugeResumeThreshold:19,
      onLanding(w) {
        w.eval('caught();caught();save()');
        saved = JSON.parse(w.localStorage.getItem(saveKey));
      }
    });
    assert.equal(result.phase,'landing',JSON.stringify(result));
    assert.deepEqual(result.errors,[]);
    const app = boot(saved);
    try {
      const key = JSON.stringify(trip.id);
      assert.equal(read(app.window, `s.caught[${key}]`),1);
      const caught = read(app.window, `s.catchMemories[${key}].first`);
      assert.deepEqual([caught.spotId,caught.baitId,caught.hookId,caught.fightMode],[trip.spot,trip.bait,trip.hook,mode]);
      assert.deepEqual(app.errors,[]);
    } finally { app.dispose(); }
  });
}
