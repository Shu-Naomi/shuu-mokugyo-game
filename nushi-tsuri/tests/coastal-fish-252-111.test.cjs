const test = require('node:test');
const assert = require('node:assert/strict');
const { boot, read, seed, saveKey } = require('./game-harness.cjs');
const { runFight } = require('./nushi-playability-v228.cjs');
const island = require('../offshore-island.js');

const trips = [
  {id:'oomejirozame', name:'オオメジロザメ', number:90, spot:'coast-sand-deep', bait:'liveMinnow', hook:'large', rod:'tideMaster', mode:'nushi',
   bank:{mapRegion:'coast', x:145, y:110, direction:'down', boatActive:true, ownedVehicles:['canoe'], equipment:{vehicle:'canoe'}}},
  {id:'akame', name:'アカメ', number:91, spot:'sea-mid', bait:'liveMinnow', hook:'large', rod:'kuroshioLure', mode:'gauge',
   bank:{mapRegion:'village', x:123, y:116, direction:'down'}},
  {id:'harisenbon', name:'ハリセンボン', number:92, spot:'offshore-cove-shallow', bait:'shrimp', hook:'medium', rod:'clearStream', mode:'gauge',
   bank:{mapRegion:island.id, ...island.fishingPoints.find(point=>point.id==='cove')}}
];

test('ordinary shore and island casts can target the three marine fish without crowding out early catches', () => {
  const app = boot({...seed(), gameMinutes:1080, caught:{}});
  const w = app.window;
  try {
    function chance(id, spotId, depth, bait, hook, period='evening') {
      const getChance = w.eval(`(function(id,spotId,distance,bait,hook,period){
        const candidates=fishingCandidates(distance,fishingSpotById(spotId),period,bait,hook);
        return (candidates.find(entry=>entry.fish.id===id)?.weight||0) / candidates.reduce((sum,entry)=>sum+entry.weight,0);
      })`);
      return getChance(id,spotId,depth,bait,hook,period);
    }
    for (const trip of trips) {
      const id = JSON.stringify(trip.id);
      assert.deepEqual(read(w,`[fishEncyclopediaData[${id}].number,fish.find(f=>f.id===${id}).name,
        petCatalog.find(f=>f.id===${id}).waterLabel,ShuRegional.legendary(${id}),fishSizeProfiles[${id}].length]`),
        [trip.number,trip.name,'海水',false,6]);
      const odds=chance(trip.id,trip.spot,{deep:84,mid:48,shallow:20}[trip.spot.split('-').at(-1)],trip.bait,trip.hook);
      assert.ok(odds>.08 && odds<.55,trip.name+' preferred tackle '+odds);
      assert.equal(chance(trip.id,'lake-shallow',20,trip.bait,trip.hook),0);
    }
    const coastal=chance('oomejirozame','coast-sand-deep',84,'liveMinnow','large');
    const estuary=chance('oomejirozame','sea-deep',84,'liveMinnow','large');
    assert.ok(estuary>0 && estuary<coastal);
    assert.ok(chance('oomejirozame','sea-deep',84,'worm','medium','day')<.01);
    assert.equal(chance('oomejirozame','sea-shallow',20,'worm','medium'),0);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

for(const trip of trips){
  test(trip.name+' lands with normal tackle, records its spot, and can enter the matching tank', () => {
    let saved;
    const result=runFight({id:trip.id, rod:trip.rod, mode:trip.mode, regionalTrip:{...trip,minutes:1080},
      delayMs:350,gaugeThreshold:42,gaugeResumeThreshold:20,
      onLanding(w){
        assert.equal(w.document.querySelector('#battleFish canvas').dataset.artSpecies,trip.id);
        w.eval('caught();caught();save()');
        saved = JSON.parse(w.localStorage.getItem(saveKey));
      }
    });
    assert.equal(result.phase,'landing',JSON.stringify(result));
    assert.deepEqual(result.errors,[]);
    assert.equal(saved.caught[trip.id],1);
    const memory=saved.catchMemories[trip.id].first;
    assert.equal(memory.spotId,trip.spot);assert.equal(memory.rodId,trip.rod);
    const app=boot({...saved,money:100000});
    try{
      const shark=trip.id==='oomejirozame';
      if(shark){
        assert.equal(read(app.window,'ShuPetLife.acquire(s,"oomejirozame",petCatalog,0,0).ok'),false);
        assert.equal(read(app.window,'ShuPetLife.buySharkTank(s,save).ok'),true);
      }
      assert.equal(read(app.window,`ShuPetLife.acquire(s,${JSON.stringify(trip.id)},petCatalog,0).ok`),true);
      assert.equal(read(app.window,'s.petLife.fish.at(-1).tank===ShuPetLife.SHARK_TANK'),shark);
      assert.deepEqual(app.errors,[]);
    }finally{app.dispose();}
  });
}
