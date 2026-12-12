const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, seed, read, saveKey } = require('./game-harness.cjs');
const { runFight } = require('./nushi-playability-v228.cjs');
const island = require('../offshore-island.js');
const eastBank = { mapRegion: island.id, ...island.fishingPoints.find(point => point.id === 'east') };
const species = [
  ['katsuo', 'カツオ', 'mid', 420], ['suma', 'スマ', 'mid', 1020],
  ['kihada', 'キハダ', 'deep', 720], ['binnaga', 'ビンナガ', 'deep', 420],
  ['aosame', 'アオザメ', 'deep', 720], ['yoshikirizame', 'ヨシキリザメ', 'deep', 1260],
  ['shiira', 'シイラ', 'shallow', 720],
];

test('the seven open-water fish have separate guide entries, marine tanks and local tackle choices', () => {
  const app = boot({ ...seed(), caught: { zarigani: 1 } });
  try {
    const w = app.window;
    const assets = new Set();
    for (const [index, [id, name, depth]] of species.entries()) {
      const key = JSON.stringify(id);
      const spot = JSON.stringify('offshore-east-' + depth);
      const details = read(w, `(() => {
        const entry=fishEncyclopediaData[${key}];
        return {number:entry.number,name:fish.find(f=>f.id===${key}).name,
          water:petCatalog.find(f=>f.id===${key}).waterLabel,legendary:ShuRegional.legendary(${key}),
          asset:ShuFishArt.species[${key}].asset,poses:ShuFishAdditions.art[${key}].boxes.length,
          rods:entry.rods.map(id=>rodData[id].name),sizes:fishSizeProfiles[${key}],
          spots:fishingSpots.filter(s=>s.weights[${key}]>0).map(s=>s.id),
          weights:['bait','lure'].map(method=>{
            battle={method,lure:'silverSpoon'};
            return fishingCandidates(70,fishingSpotById(${spot}),'day','liveMinnow','large').find(e=>e.fish.id===${key}).weight;
          })};
      })()`);
      assert.deepEqual([details.number, details.name, details.water, details.legendary], [83 + index, name, '海水', false]);
      assert.equal(details.poses, 8);
      assets.add(details.asset);
      assert.ok(details.rods.includes('黒潮のルアーロッド') && details.rods.includes('海王の竿'));
      assert.ok(details.spots.includes('offshore-east-' + depth));
      assert.ok(details.spots.every(spotId => /^(offshore-east|coast-reef)-/.test(spotId)));
      assert.ok(details.weights.every(weight => weight > 0));
      assert.equal(details.sizes.length, 6);
      assert.ok(details.sizes.every((tier, i, all) => tier.maxHundredths >= tier.minHundredths &&
        (!i || tier.minHundredths === all[i - 1].maxHundredths + 1)));
    }
    assert.equal(assets.size, species.length);
    assert.equal(read(w, 's.caught.zarigani'), 1);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

for (const [index, [id, , depth, minutes]] of species.entries()) {
  const useLure = index % 2 === 0;
  const rod = useLure ? 'kuroshioLure' : 'tideMaster';
  const mode = useLure ? 'nushi' : 'gauge';
  test(id + ' can be hooked, landed and kept from the east current with ' + rod, () => {
    const trip = { bank: eastBank, spot: 'offshore-east-' + depth, bait: 'liveMinnow', hook: 'large', minutes };
    let saved;
    const result = runFight({
      id, rod, mode, regionalTrip: trip, delayMs: 600, waterFxSeed: 301,
      gaugeThreshold: 45, gaugeResumeThreshold: 20,
      onLanding(w) {
        const [money, price] = read(w, '[s.money,battle.specimen.price]');
        w.eval('caught();caught();hideCatchCard();save()');
        saved = JSON.parse(w.localStorage.getItem(saveKey));
        const memory = saved.catchMemories[id].first;
        assert.equal(saved.money, money + price);
        assert.equal(saved.caught[id], 1);
        assert.deepEqual([memory.spotId, memory.rodId, memory.baitId, memory.hookId, memory.fightMode],
          [trip.spot, rod, useLure ? 'silverSpoon' : 'liveMinnow', useLure ? '' : 'large', mode]);
      },
    });
    assert.deepEqual(result.errors, []);
    assert.equal(result.phase, 'landing', JSON.stringify(result));
    // Fund the separate pet shop purchase after checking the catch payout above.
    const restored = boot({ ...saved, money: 20000 });
    try {
      assert.equal(read(restored.window, 's.fishCatchRecords.' + id + '.last.spotId'), trip.spot);
      // A new shark owner needs the dedicated tank as well as the fish budget.
      if (id === 'aosame' || id === 'yoshikirizame') {
        assert.equal(read(restored.window, 'ShuPetLife.acquire(s,' + JSON.stringify(id) + ',petCatalog,0).ok'), false);
        restored.window.eval('s.money += ShuPetLife.SHARK_TANK_PRICE');
        assert.equal(read(restored.window, 'ShuPetLife.buySharkTank(s).ok'), true);
      }
      assert.equal(read(restored.window, 'ShuPetLife.acquire(s,' + JSON.stringify(id) + ',petCatalog,0).ok'), true);
      assert.deepEqual(restored.errors, []);
    } finally { restored.dispose(); }
  });
}

test('the shore hints lead to targetable reef and open-water fish before a first catch', () => {
  for (const trip of [
    {bank:'west', id:'mejina', name:'メジナ', bait:'shrimp', hook:'medium', rod:'shoreReed', distances:[20,48], minChance:.23},
    {bank:'east', id:'aosame', name:'アオザメ', bait:'liveMinnow', hook:'large', rod:'tideMaster', distances:[48,80], minChance:.10}
  ]) {
    const app = boot({...seed(), mapRegion:island.id, ...island.fishingPoints.find(p=>p.id===trip.bank),
      gameMinutes:720, caught:{}, ownedRods:[trip.rod], selectedRod:trip.rod, ownedHooks:['medium','large'],
      selectedBait:trip.bait, selectedHook:trip.hook, baits:{[trip.bait]:10}});
    try {
      const w = app.window;
      w.eval('action()');
      assert.equal(read(w,'battle.phase'),'prep');
      assert.match(w.document.querySelector('#battleMsg').textContent, new RegExp(trip.name));
      w.eval('beginFishing();clearInterval(timer)');
      const chances = trip.distances.map(distance => read(w,`(() => {
        const depth=depthForCast(battle.waterZone,${distance},battle.minimumDepth);
        const spot=fishingSpotById('offshore-'+battle.offshoreType+'-'+depth);
        const candidates=fishingCandidates(${distance},spot,gameClockAt(sceneGameMinutes()).period,battle.bait,battle.hook);
        return (candidates.find(entry=>entry.fish.id===${JSON.stringify(trip.id)})?.weight || 0)
          / candidates.reduce((sum,entry)=>sum+entry.weight,0);
      })()`));
      assert.ok(chances[0] > 0 && chances[0] < chances[1], trip.name+' also bites one zone closer');
      assert.ok(chances[1] >= trip.minChance && chances[1] < .5, trip.name+' has a practical best depth');
      assert.deepEqual(app.errors,[]);
    } finally { app.dispose(); }
  }
});
