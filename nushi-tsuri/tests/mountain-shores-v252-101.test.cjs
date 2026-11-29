const { test } = require('node:test');
const assert = require('node:assert/strict');
const Mountain = require('./fixtures/current-game-scripts.cjs').load('mountain-region');

// Foot positions traced on the five displayed paintings in 240 × 135 field
// coordinates. The players start on dirt and use the ordinary four-unit step.
const crossings = [
  ['stream', 80, 25, 'right', 84, 25],          // spur east of the northern pass
  ['stream', 150, 114, 'left', 146, 114],       // inside edge of the entrance bend
  ['mountainPond', 111, 120, 'left', 108, 120], // west side of the broad entrance
  ['mountainMarsh', 33, 46, 'right', 37, 46],   // northwest loop beside the reeds
  ['mountainMarsh', 39, 96, 'right', 43, 96],   // southwest loop
  ['wetland', 232, 42, 'left', 228, 42],        // east bend above the reed marsh
  ['cave', 17, 62, 'left', 13, 62],             // gravel strip along the west wall
  ['cave', 23, 59, 'right', 23, 59],            // rock foot at the waterline
];

test('the painted road edges admit a normal tap and lake water stops the same tap', () => {
  for (const [region, x, y, direction, endX, endY] of crossings) {
    assert.ok(Mountain.walkable(x, y, region));
    assert.deepEqual(Mountain.moveTarget(x, y, direction, 4, region),
      {x: endX, y: endY}, region + ' at ' + [x, y]);
  }
});

test('the rendered water margins use the same shoreline for walking and casting', () => {
  const samples = [
    ['stream', 'stream', [[121,86],[125,84],[97,131]]],
    ['stream', 'pond', [[56,52]]],
    ['mountainPond', 'highPond', [[68,40],[67.5,40.5]]],
    ['wetland', 'wetCreek', [[93,80],[119.5,64.5],[99,72]]],
    ['wetland', 'wetMarsh', [[202,113]]],
    ['cave', 'underground', [[219,56],[28,69],[150,20]]],
  ];
  for (const [region, type, points] of samples) {
    for (const [x, y] of points) {
      assert.equal(Mountain.waterType(x, y, region), type, region + ' at ' + [x, y]);
      assert.equal(Mountain.walkable(x, y, region), false);
    }
  }
  assert.equal(Mountain.fishingWater(23,59,'right','cave')?.type, 'underground');
  for (const [x, y, direction] of [[120,61,'up'],[120,84,'down']]) {
    assert.equal(Mountain.fishingWater(x,y,direction,'mountainMarsh')?.type, 'highMarsh');
  }
});
