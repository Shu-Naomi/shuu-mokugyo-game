const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');
const {runFight} = require('./nushi-playability-v228.cjs');
const {load} = require('./fixtures/current-game-scripts.cjs');
const island = load('offshore-island');
const id = 'hoojirozame';
const trip = {
  bank: {mapRegion:island.id, ...island.fishingPoints.find(p => p.id === 'east')},
  spot:'offshore-east-deep', minutes:1080, bait:'liveMinnow', hook:'large',
};

test('the great white is a rare local sea fish with a dusk preference and six size grades', () => {
  const app = boot({...seed(), ...trip.bank, gameMinutes:trip.minutes, caught:{nishiondenzame:1}});
  try {
    const w = app.window;
    assert.deepEqual(read(w, 'fishingSpots.filter(p=>p.weights.hoojirozame>0).map(p=>p.id)'), [trip.spot]);
    const entry = read(w, 'fishEncyclopediaData.hoojirozame');
    assert.equal(entry.number, 106);
    assert.equal(entry.scientific, 'Carcharodon carcharias');
    assert.match(entry.tip, /夕方.*活き小魚＋ハリ大.*深場/);
    assert.equal(read(w, 'petCatalog.find(f=>f.id==="hoojirozame").waterLabel'), '海水');
    assert.deepEqual(read(w, '[s.caught.nishiondenzame,s.caught.hoojirozame||0]'), [1,0]);
    const tiers = read(w, 'fishSizeProfiles.hoojirozame');
    assert.equal(tiers.length, 6);
    tiers.forEach(({minHundredths, maxHundredths}, i) => {
      assert.ok(minHundredths < maxHundredths);
      if (i) assert.equal(minHundredths, tiers[i-1].maxHundredths + 1);
    });
    const odds = read(w, `(()=>{
      const chance=(period, method='bait')=>{
        battle={method, lure:'silverSpoon'};
        const pool=fishingCandidates(84,fishingSpotById('offshore-east-deep'),period,'liveMinnow','large');
        return pool.find(row=>row.fish.id==='hoojirozame').weight / pool.reduce((n,row)=>n+row.weight,0);
      };
      return {dusk:chance('evening'),day:chance('day'),night:chance('night'),spoon:chance('evening','lure')};
    })()`);
    assert.ok(odds.dusk > .01 && odds.dusk < .05);
    assert.ok(odds.dusk > Math.max(odds.day, odds.night, odds.spoon) && odds.spoon > 0);
    assert.deepEqual(app.errors, []);
  } finally { app.dispose(); }
});

for (const [rod, mode] of [['tideMaster','nushi'], ['kuroshioLure','gauge']]) {
  test('an east-current great white can be landed and kept with '+rod+' in '+mode, () => {
    let saved;
    const fight = runFight({
      id, rod, mode, regionalTrip:trip, delayMs:600, waterFxSeed:301,
      gaugeThreshold:42, gaugeResumeThreshold:19,
      onLanding(w) {
        w.eval('caught();caught();hideCatchCard();save()');
        saved = JSON.parse(w.localStorage.getItem(saveKey));
      },
    });
    assert.equal(fight.phase, 'landing', JSON.stringify(fight));
    assert.deepEqual(fight.errors, []);
    assert.equal(saved.caught[id], 1);
    const first = saved.catchMemories[id].first;
    assert.deepEqual([first.spotId,first.rodId,first.fightMode,first.baitId],
      [trip.spot,rod,mode,rod==='tideMaster' ? trip.bait : 'silverSpoon']);
    const app = boot({...saved, money:100000});
    try {
      const w = app.window;
      assert.equal(read(w, 's.fishCatchRecords.hoojirozame.last.spotId'), trip.spot);
      assert.equal(read(w, 'ShuPetLife.canHouse(s,"hoojirozame",petCatalog,0)'), false);
      assert.equal(read(w, 'ShuPetLife.buySharkTank(s).ok'), true);
      assert.equal(read(w, 'ShuPetLife.acquire(s,"hoojirozame",petCatalog,0).fish.tank'), w.ShuPetLife.SHARK_TANK);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  });
}

test('both great white colours keep their fins and upper jaw attached through all 97 displayed headings', async () => {
  const {createCanvas, loadImage} = require('@napi-rs/canvas');
  const {silhouette} = require('./projected-fish-silhouette.cjs');
  const art = load('fish-art');
  const image = await loadImage(require('node:path').resolve(__dirname,'..',art.assets(id)[0]));
  const ctx = createCanvas(448,224).getContext('2d');
  const queue = new Int32Array(448*224);
  const offsets = [-449,-448,-447,-1,1,447,448,449];
  const colour = load('aquarium-mutations').form(id,'obsidian').artId;
  const motions = [{}, {swimDrive:.15,swimEffort:1.2},
    {swimDrive:1,swimEffort:2.08,resistanceBend:1.4},
    {swimDrive:.78,swimEffort:2,resistanceBend:-1.4}];
  for (const variant of [id,colour]) for (const motion of motions) for (let i=0;i<=96;i++) {
    const heading = i/16;
    const label = variant+' heading '+heading+' drive '+(motion.swimDrive ?? 'tank');
    assert.ok(art.draw(ctx,image,variant,7,heading,()=>image,{...motion,swimFrame:(i%16)/2}));
    const {bytes,count,edge} = silhouette(ctx);
    assert.equal(edge,0,label+' frame margin');
    assert.ok(count>3500,label+' full body');
    const pose = art.pose(variant,7,heading,motion.swimDrive!==undefined);
    const [u,v] = motion.swimDrive===undefined ? pose.target : art.fightLip(variant,pose);
    const lip = Math.floor(u*448)+Math.floor(v*224)*448;
    assert.ok(bytes[lip*4+3]>=150,label+' visible lip');
    // Flood-fill from the hook on a copy of the frame. The clear margin
    // checked above also keeps all eight neighbour reads inside the raster.
    queue[0]=lip;
    bytes[lip*4+3]=0;
    let touched=1;
    for (let j=0;j<touched;j++) for (const offset of offsets) {
      const pixel = queue[j]+offset;
      if (bytes[pixel*4+3]<=100) continue;
      bytes[pixel*4+3]=0;
      queue[touched++]=pixel;
    }
    assert.equal(touched,count,label+' detached fin or tail');
  }
});
