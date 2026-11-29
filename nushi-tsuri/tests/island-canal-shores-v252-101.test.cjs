const {test} = require('node:test');
const assert = require('node:assert/strict');
const scripts = require('./fixtures/current-game-scripts.cjs');
const Life = scripts.load('world-life');
const Coast = scripts.load('coast-voyage');
const Island = scripts.load('offshore-island');
const Rural = scripts.load('rural-canals');
const Mountain = scripts.load('mountain-region');

test('the lane behind the mill joins the bridge and feet stop at the water below the mill', () => {
  const move = (x,y,d) => Mountain.moveTarget(x,y,d,4,Rural.id);
  assert.deepEqual(move(146,51,'left'), {x:142,y:51});
  assert.deepEqual(move(142,51,'right'), {x:146,y:51});
  assert.deepEqual(move(140,49,'left'), {x:136,y:49});
  assert.deepEqual(move(117,125,'right'), {x:121,y:125});
  assert.deepEqual(move(124,76,'up'), {x:124,y:76});
  assert.equal(Mountain.waterType(124,75,Rural.id),'canalCurrent');
  for(const p of Rural.fishingPoints) {
    assert.equal(Mountain.fishingWater(p.x,p.y,p.direction,Rural.id)?.type,p.type);
  }
});

test('the ferry deck edge stops feet at the actual planks and the lookout bend allows a return walk', () => {
  const move = (x,y,d) => Life.moveTarget(x,y,d,4,Island.walkable);
  assert.deepEqual(move(131,96,'right'), {x:134,y:96});
  assert.ok(Island.water(135,96));
  assert.deepEqual(move(200,65,'right'), {x:204,y:65});
  assert.deepEqual(move(204,65,'left'), {x:200,y:65});
  for(const p of Island.fishingPoints) {
    const cast = Island.fishingWater(p.x,p.y,p.direction);
    assert.equal(cast?.type,p.id);
    assert.ok(Island.water(cast.x,cast.y));
  }
  assert.ok(Island.walkable(Island.entry.x,Island.entry.y));
});

test('feet can reach the reef ledge, but neither feet nor boats enter its pool or cliffs', () => {
  const move = (x,y,d) => Life.moveTarget(x,y,d,4,Coast.shore);
  assert.deepEqual(move(60,73,'up'), {x:60,y:70});
  assert.deepEqual(move(70,90,'down'), {x:70,y:90});
  for (const [x,y] of [[70,93],[69,109],[144,65]]) {
    assert.equal(Coast.shore(x,y),false);
    assert.equal(Coast.water(x,y),false);
  }
  for (const [x,y] of [[54.5,75.25],[180,89],[98,92],[145,110]]) {
    assert.equal(Coast.shore(x,y),false);
    assert.equal(Coast.water(x,y),true);
  }
  for (const dock of Object.values(Coast.docks)) {
    for(const dx of [-7.8,0,7.8])assert.ok(Coast.water(dock.water.x+dx,dock.water.y));
  }
  for(const dock of [Coast.docks.reef,Coast.docks.sand]) {
    assert.ok(Coast.shore(dock.land.x,dock.land.y));
  }
  assert.equal(Coast.coastName(95,84),'reef');
  assert.equal(Coast.coastName(105,96),'sand');
  assert.equal(Coast.fishingWater(70,108,'down')?.zone,'sea');
});
