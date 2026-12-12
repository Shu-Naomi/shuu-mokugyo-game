const {test} = require('node:test');
const assert = require('node:assert/strict');
const scripts = require('./fixtures/current-game-scripts.cjs');
const rural = scripts.load('rural-canals');
const mountain = scripts.load('mountain-region');
const directions = ['up','right','down','left'];

test('rural lanes follow the west bend, mill steps and bridge ramp, clear of the walls and posts', () => {
  const standing = pixels => {
    const {x,y} = rural.point(pixels);
    return mountain.walkable(x,y,rural.id);
  };
  // Pixel probes on the original 1672 × 941 painting, independent of the polygons.
  for (const dry of [[223,104],[100,209],[72,382],  // upper sluice and outside bend
                     [424,513],[366,470],[480,463], // steps and stone apron
                     [1090,412],[1148,486],[1172,493],[1285,593]]) {      // bridgehead and dirt spur
    assert.ok(standing(dry), 'blocked path at '+dry);
  }
  for (const solid of [[145,111],[104,156],[264,527], // trees, bank and fence
                       [391,513],[331,442],[473,451],  // wall, logs and barrel
                       [1135,489],[1171,441],[1520,105],[1399,382]]) {
    assert.ok(!standing(solid), 'obstacle passable at '+solid);
  }
  for (const spot of rural.fishingPoints) {
    assert.equal(mountain.fishingWater(spot.x,spot.y,spot.direction,rural.id)?.type, spot.type);
  }
});

test('each rural branch is reachable with ordinary steps and the return to the village stays open', () => {
  // A step can end early at the lane edge. Its reverse need not end at
  // the original position, so test the actual directed graph both ways.
  const key = p => p.x+','+p.y;
  const queue = [rural.entry], back = new Map([[key(rural.entry), []]]);
  const returns = new Set();
  for (const p of queue) {
    if (mountain.atReturnGate(p.x,p.y,rural.id)) returns.add(key(p));
    for (const d of directions) {
      const next = mountain.moveTarget(p.x,p.y,d,4,rural.id);
      const dest = key(next);
      if (!back.has(dest)) {
        back.set(dest,[]);
        queue.push(next);
      }
      back.get(dest).push(key(p));
    }
  }
  for (const target of [[206,100],[366,470],[1285,593],[1130,459],[683,291],[1492,110],[1604,330]]) {
    const {x,y} = rural.point(target);
    assert.ok(queue.some(p => Math.hypot(p.x-x,p.y-y) < 2), 'unreachable lane at '+target);
  }
  for (const dest of returns) {
    for (const start of back.get(dest)) returns.add(start);
  }
  assert.equal(returns.size, back.size, 'a player can get stuck away from the south gate');
});
