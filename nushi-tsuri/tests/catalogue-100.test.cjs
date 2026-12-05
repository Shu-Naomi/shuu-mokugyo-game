const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');
const {runFight} = require('./nushi-playability-v228.cjs');
const roster = require('./fixtures/fish-roster-counts.cjs');
const scripts = require('./fixtures/current-game-scripts.cjs');
const rural = scripts.load('rural-canals');
const island = scripts.load('offshore-island');
const lake = {mapRegion:'village', x:135, y:48, direction:'up'};
const river = {mapRegion:'village', x:123, y:92, direction:'left'};
const harbor = {mapRegion:'village', x:123, y:116, direction:'down'};
const reef = {mapRegion:'coast', x:95, y:84, direction:'up', boatActive:true, ownedVehicles:['canoe'], equipment:{vehicle:'canoe'}};
const islandBank = id => ({mapRegion:island.id, ...island.fishingPoints.find(point=>point.id===id)});
const backwater = {mapRegion:rural.id, ...rural.fishingPoints.find(point=>point.type==='canalBackwater')};

const trips = [
  {id:'kanehira', name:'カネヒラ', number:93, water:'淡水', bank:backwater, spot:'mountain-canalBackwater-shallow', minutes:720, rod:'youngBamboo', bait:'paste', hook:'small'},
  {id:'hasu', name:'ハス', number:94, water:'淡水', bank:river, route:'river', spot:'river-mid', minutes:420, rod:'lureRod'},
  {id:'biwamasu', name:'ビワマス', number:95, water:'淡水', bank:lake, spot:'lake-deep', minutes:420, rod:'kuroshioLure'},
  {id:'biwakoounamazu', name:'ビワコオオナマズ', number:96, water:'淡水', bank:lake, spot:'lake-deep', minutes:1260, rod:'tideMaster', bait:'liveMinnow', hook:'large'},
  {id:'tobiuo', name:'トビウオ', number:97, water:'海水', bank:islandBank('east'), spot:'offshore-east-shallow', minutes:720, rod:'youngBamboo', bait:'shrimp', hook:'small'},
  {id:'tachiuo', name:'タチウオ', number:98, water:'海水', bank:harbor, spot:'sea-deep', minutes:1080, rod:'kuroshioLure'},
  {id:'minokasago', name:'ミノカサゴ', number:99, water:'海水', bank:reef, spot:'coast-reef-mid', minutes:1080, rod:'shoreReed', bait:'liveMinnow', hook:'medium'},
  {id:'matsukasauo', name:'マツカサウオ', number:100, water:'海水', bank:islandBank('west'), spot:'offshore-west-deep', minutes:1260, rod:'clearStream', bait:'smallShrimp', hook:'small'}
];

test('the catalogue keeps previous records and eight independent undiscovered species with useful fishing guides', () => {
  const app=boot({...seed(),caught:{akame:2,nushi:1}});
  try{
    const w=app.window;
    const numbers=read(w,'fish.map(f=>fishEncyclopediaData[f.id].number).sort((a,b)=>a-b)');
    assert.deepEqual(numbers,Array.from({length:roster.total},(_,i)=>i+1));
    assert.equal(read(w,'s.caught.akame'),2);
    const assets=new Set();
    for(const trip of trips){
      const key=JSON.stringify(trip.id), spot=JSON.stringify(trip.spot);
      const result=read(w,`(() => {
        const guide=fishEncyclopediaData[${key}],art=ShuFishAdditions.art[${key}];
        return {number:guide.number,name:fish.find(f=>f.id===${key}).name,tip:guide.tip,
          water:petCatalog.find(f=>f.id===${key}).waterLabel,legendary:ShuRegional.legendary(${key}),
          caught:s.caught[${key}]||0,weight:fishingSpotById(${spot}).weights[${key}],
          sizeBands:fishSizeProfiles[${key}].length,asset:art.asset,boxes:art.boxes.length,heads:art.heads.length};
      })()`);
      assert.deepEqual([result.number,result.name,result.water,result.caught,result.legendary],[trip.number,trip.name,trip.water,0,false]);
      assert.equal(result.sizeBands,6);assert.equal(result.boxes,8);assert.equal(result.heads,8);
      assert.ok(result.tip.length>12 && result.weight>0);
      assets.add(result.asset);
    }
    assert.equal(assets.size,8);
    const giantCatfishChance=read(w,`(() => {
      s.gameMinutes=1260;
      const candidates=fishingCandidates(84,fishingSpotById('lake-deep'),'night','liveMinnow','large');
      return candidates.find(entry=>entry.fish.id==='biwakoounamazu').weight /
        candidates.reduce((total,entry)=>total+entry.weight,0);
    })()`);
    assert.ok(giantCatfishChance>.08 && giantCatfishChance<.35,'nighttime large bait leaves room for other lake fish');
    assert.deepEqual(app.errors,[]);
  }finally{app.dispose();}
});

for(const trip of trips){
  test(trip.name+' can be landed, recorded, and kept after loading the save',()=>{
    let saved;
    const result=runFight({id:trip.id, rod:trip.rod, mode:'gauge', regionalTrip:trip,
      delayMs:350, gaugeThreshold:42,gaugeResumeThreshold:20,
      onLanding(w){
        assert.equal(w.document.querySelector('#battleFish canvas').dataset.artSpecies,trip.id);
        w.eval('caught();caught();save()');
        saved=JSON.parse(w.localStorage.getItem(saveKey));
      }
    });
    assert.equal(result.phase,'landing',JSON.stringify(result));
    assert.deepEqual(result.errors,[]);
    assert.equal(saved.caught[trip.id],1);
    const memory=saved.catchMemories[trip.id].first;
    assert.deepEqual([memory.spotId,memory.rodId,memory.baitId,memory.hookId],
      [trip.spot,trip.rod,trip.bait||'silverSpoon',trip.hook||'']);
    const app=boot({...saved,money:100000});
    try{
      const w=app.window, id=JSON.stringify(trip.id);
      assert.equal(read(w,`s.fishCatchRecords[${id}].last.spotId`),trip.spot);
      assert.ok(read(w,`ShuPetLife.acquire(s,${id},petCatalog,0).ok`));
      assert.deepEqual(app.errors,[]);
    }finally{app.dispose();}
  });
}
