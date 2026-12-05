'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read, saveKey} = require('./game-harness.cjs');
const currentScripts = require('./fixtures/current-game-scripts.cjs');
const M = currentScripts.load('aquarium-mutations');
const P = currentScripts.load('pet-life');
const A = currentScripts.load('aquarium-life');
const id='oomejirozame';
const shark={id,name:'オオメジロザメ',price:5000,min:6000,start:9000,max:32000,waterLabel:'海水'};
const orange={checked:true,kind:'orange',ruleVersion:1};
const catalog=[shark];

test('wild bull sharks draw orange and their eggs use the established saved one-in-a-thousand draw',()=>{
  let rolls=0;
  const roll=()=>{rolls++;return 0;};
  assert.equal(M.wildMutation('funa',roll),null);assert.equal(rolls,0);
  assert.deepEqual(M.wildMutation(id,roll),orange);assert.equal(rolls,1);
  assert.equal(M.wildMutation(id,()=>.001),null);
  const state={petLife:{mutationSeed:'a'.repeat(32)}};
  M.confirmSaved(state);
  const egg={uid:'egg-1',species:id,generation:2,laidDay:3,parents:{mother:'pet-2',father:'pet-1'}};
  assert.equal(M.draw(state,{...egg,generation:1},()=>[0]).kind,'normal');
  assert.equal(M.draw(state,egg,()=>[1]).kind,'normal');
  assert.deepEqual(M.draw(state,egg,()=>[0]),orange);
  assert.equal(M.draw(state,{...egg,species:'funa'},()=>[0]).kind,'gold');
});

test('rare individual is claimed once at its caught length; ordinary sales, boarding and reload keep their identities',()=>{
  const row={ordinal:2,kind:'orange',hundredths:17235,spotId:'coast-sand-deep',gameMinutes:720,claimed:false};
  const s={money:40000,caught:{[id]:3},fishCatchRecords:{[id]:{wildCatches:[row]}}};
  P.normalize(s,catalog,['shuu'],0);
  const claim=persist=>P.acquireWild(s,id,2,catalog,0,P.SHARK_TANK,persist);
  assert.equal(claim(()=>true).ok,false);
  assert.equal(row.claimed,false);
  assert.equal(P.buySharkTank(s,()=>true).ok,true);
  const afterTank=40000-P.SHARK_TANK_PRICE;
  assert.equal(claim(()=>false).ok,false);
  assert.equal(row.claimed,false);assert.equal(s.money,afterTank);assert.equal(s.petLife.fish.length,0);
  const wild=claim(()=>true).fish;assert.ok(wild);
  assert.equal(row.claimed,true);assert.equal(s.money,afterTank-shark.price);
  assert.equal(wild.species,id);assert.deepEqual(wild.mutation,orange);
  assert.equal(wild.catchOrdinal,2);assert.equal(wild.length,17235);assert.equal(wild.origin,'wild');
  assert.equal(A.appearance(wild,catalog).artId,'oomejirozameOrange');
  assert.equal(claim(()=>true).ok,false);
  const ordinary=P.acquire(s,id,catalog,0).fish;
  assert.equal(ordinary.tank,P.SHARK_TANK);
  assert.equal(ordinary.mutation.kind,'normal');
  assert.equal(P.boardFish(s,wild.uid,catalog,0,()=>true).ok,true);
  const restored=JSON.parse(JSON.stringify(s));P.normalize(restored,catalog,['shuu'],0);
  const boarded=restored.petLife.boarded[0];
  assert.deepEqual([boarded.uid,boarded.catchOrdinal,boarded.length,boarded.mutation],[wild.uid,2,17235,orange]);
  assert.equal(P.withdrawFish(restored,wild.uid,0,catalog,0,()=>true).ok,false);
  assert.equal(P.withdrawFish(restored,wild.uid,P.SHARK_TANK,catalog,0,()=>true).ok,true);
  assert.equal(P.acquireWild(restored,id,2,catalog,0,P.SHARK_TANK,()=>true).ok,false);
  assert.equal(restored.petLife.mutationDiscoveries[0].kind,'orange');
});

test('a rare landed specimen uses its own colour on the fight, catch card, record and saved display, even after another catch',()=>{
  const app=boot({...seed(),money:100000},undefined);const w=app.window;let saved;
  try{
    const samples=w.eval(`(()=>{
      const f=fish.find(f=>f.id==='oomejirozame');
      const build=colour=>{let draws=[.5,.5,colour];return rollFishSpecimen(f,()=>draws.shift());};
      const a=build(0),b=build(.001);return [a,b];
    })()`);
    assert.deepEqual(JSON.parse(JSON.stringify(samples[0].mutation)),orange);
    assert.equal(samples[1].mutation,undefined);
    assert.equal(samples[0].hundredths,samples[1].hundredths);
    for(const [n,specimen] of samples.entries()){
      w.testSpecimen=specimen;
      w.eval(`battle={phase:"fight",f:fish.find(f=>f.id==="oomejirozame"),spot:"coast-sand-deep",rod:"tideMaster",
         method:"bait",bait:"liveMinnow",hook:"large",fightMode:"gauge",castLocale:"coast-sand",specimen:testSpecimen};
         drawFishAtlasFrame(document.querySelector('#battleFish'),fishAssets.oomejirozame,8,0,"oomejirozame");`);
      const expected=n===0?'oomejirozameOrange':id;
      assert.equal(w.document.querySelector('#battleFish canvas').dataset.artVariant,expected);
      w.eval('caught();caught()');
      assert.equal(w.document.querySelector('#catchFish canvas').dataset.artVariant,expected);
      assert.equal(w.document.querySelector('#catchTitle').textContent,n===0?'オレンジ色のオオメジロザメ':'オオメジロザメ');
    }
    assert.equal(read(w,'s.caught.oomejirozame'),2);
    assert.deepEqual(read(w,'s.fishCatchRecords.oomejirozame.wildCatches.map(r=>[r.ordinal,r.hundredths,r.kind])'),[[1,samples[0].hundredths,'orange']]);
    assert.match(w.eval('fishdexTackleHistory(fish.find(f=>f.id==="oomejirozame"))'),/オレンジ色のオオメジロザメ 1匹/);
    w.eval('save()');saved=JSON.parse(w.localStorage.getItem(saveKey));
  }finally{app.dispose();}
  const loaded=boot(saved);try{
    const w=loaded.window;
    const rows=read(w,'aquariumCatchOptions("oomejirozame").map(r=>[r.fish.uid,r.fish.mutation?.kind])');
    assert.deepEqual(rows,[['catch-oomejirozame-2',null],['catch-oomejirozame-1','orange']]);
    assert.equal(read(w,'s.fishCatchRecords.oomejirozame.wildCatches.length'),1);
  }finally{loaded.dispose();}
});
