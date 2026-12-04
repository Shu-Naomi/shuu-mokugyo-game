const { test } = require('node:test');
const assert = require('node:assert/strict');
const scripts = require('./fixtures/current-game-scripts.cjs');
const Mountain = scripts.load('mountain-region');
const Coast = scripts.load('coast-voyage');
const Life = scripts.load('world-life');

// Foot positions traced on the background independently of the collision polygons.
// Use the same swept cardinal movement as the direction buttons, in both directions.
function walkBothWays(points, move) {
  for (const route of [points, [...points].reverse()]) {
    let [x, y] = route[0];
    for (const [nextX, nextY] of route.slice(1)) {
      assert.ok(x === nextX || y === nextY, 'one cardinal leg');
      const direction = x < nextX ? 'right' : x > nextX ? 'left' : y < nextY ? 'down' : 'up';
      const distance = Math.abs(nextX - x) + Math.abs(nextY - y);
      for (let remaining = distance; remaining > 0; remaining -= 4) {
        const stride = Math.min(remaining, 4);
        const next = move(x, y, direction, stride);
        assert.equal(Math.abs(next.x - x) + Math.abs(next.y - y), stride,
          'blocked at (' + x + ', ' + y + ') heading ' + direction);
        ({ x, y } = next);
      }
      assert.deepEqual([x, y], [nextX, nextY]);
    }
  }
}

const wetlandMove = (x, y, direction, stride) => Mountain.moveTarget(x, y, direction, stride, 'wetland');

test('wetland bridge reaches the painted fishing point on the east bank', () => {
  walkBothWays([[124,57],[134,57],[134,59],[138,59],[138,61],[142,61],
    [142,63],[146,63],[146,65],[150,65],[150,67],[153,67]], wetlandMove);
  assert.equal(Mountain.fishingWater(153,67,'down','wetland')?.type, 'wetMarsh');
  for (const [x,y] of [[143,57],[145,70],[162,71]]) {
    assert.equal(Mountain.waterType(x,y,'wetland'), 'wetMarsh');
    assert.equal(Mountain.walkable(x,y,'wetland'), false);
  }
});

test('wetland north fork, eastern bend and southwest fishing bank allow a return walk', () => {
  for (const line of [
    [[215,21],[215,26],[216,26],[216,31]],
    [[231,63],[231,71],[231,82]],
    [[138,106],[138,108],[142,108],[142,111],[145,111],[145,113]]
  ]) walkBothWays(line, wetlandMove);
  assert.equal(Mountain.walkable(224,70,'wetland'), false);
  assert.equal(Mountain.walkable(138,100,'wetland'), false);
});

for (const [id, bank, tip, y, beyond] of [['sand',115,107,77,104], ['reef',88,96,92,99]]) {
  test(id + ' island dock boards carry feet to the tip and keep boats in water', () => {
    walkBothWays([[bank,y],[tip,y]], (x,y,d,n) => Life.moveTarget(x,y,d,n,Coast.shore));
    assert.equal(Coast.water(tip,y), false);
    assert.equal(Coast.near({x:tip,y},Coast.docks[id].land,Coast.docks[id].radius), true);
    for (const [x,py] of [[beyond,y],[tip,y-4],[tip,y+4]]) {
      assert.equal(Coast.shore(x,py), false);
      assert.equal(Coast.water(x,py), true);
    }
  });
}

test('wetland widened bends, shop approach and doorway keep a return route',()=>{
  for(const line of [[[79,64],[87,64]],[[234,64],[234,76]],[[177,37],[161,37],[161,33]]]){
    walkBothWays(line,wetlandMove);
  }
  assert.equal(Life.nearby({mapRegion:'wetland',x:161,y:33,direction:'up'}).id,'wetland-shop');
  assert.equal(Mountain.walkable(161,32,'wetland'),false);
  for(const [x,y] of [[69,58],[222,70],[110,80]])assert.equal(Mountain.walkable(x,y,'wetland'),false);
});

test('wetland trail shoulders carry feet across the full road in both directions', () => {
  // Cross-sections through the entry, lily pond, shop road, reed bank and southern loop.
  for (const crossing of [
    [[214,8], [228,8]],
    [[14,26], [26,26]],
    [[181,27], [181,37]],
    [[227,79], [237,79]],
    [[165,112], [165,122]],
    [[127,48], [127,61]],
  ]) walkBothWays(crossing, wetlandMove);
});

test('both edges of the wide bridge cross the creek, and the water stops the player beyond the deck', () => {
  for (const y of [53,62]) {
    walkBothWays([[99,y], [126,y]], wetlandMove);
    assert.equal(Mountain.fishingWater(114,y,'up','wetland'), null);
    assert.equal(Mountain.fishingWater(114,y,'down','wetland'), null);
  }
  for (const [edgeY,waterY,direction] of [[53,52,'up'],[62,63,'down']]) {
    assert.equal(Mountain.waterType(114,waterY,'wetland'), 'wetCreek');
    assert.deepEqual(wetlandMove(114,edgeY,direction,4), {x:114,y:edgeY});
  }
});

test('both wetland facades stop movement at the wall, and each front door opens from the road', () => {
  const {boot,seed,read} = require('./game-harness.cjs');
  const {routeTo} = require('./wetland-v227.cjs');
  const venues = [
    {id:'wetland-shop', start:[181,35], door:[162,34], wall:[170,31], panel:'#store'},
    {id:'wetland-house', start:[76,70], door:[57,101], wall:[43,97], panel:'#worldHouse'},
  ];
  for (const {id,start,door:[x,y],wall,panel} of venues) {
    assert.equal(Life.solid(...wall,'wetland'), true, id + ' wall near facade edge');
    assert.equal(Mountain.walkable(...wall,'wetland'), false, id);
    const threshold = wetlandMove(x,y+4,'up',16);
    assert.deepEqual(threshold, {x,y:y-1}, id + ' stops at entrance');
    assert.equal(Life.nearby({mapRegion:'wetland',...threshold,direction:'up'})?.id, id);
    assert.equal(Life.nearby({mapRegion:'wetland',...threshold,direction:'down'}), null);

    const app = boot({...seed(),mapRegion:'wetland',x:start[0],y:start[1],soundEnabled:false});
    try {
      const w = app.window;
      const route = routeTo(w,'wetland',(px,py) =>
        Math.abs(px-x) <= 2 && py > y && py <= y+4);
      assert.ok(route.length, id + ' approach has a walking route');
      for (const direction of route) w.move(direction);
      w.move('up');
      assert.equal(read(w,'ShuWorldLife.nearby(s)?.id'), id);
      w.document.querySelector('#action').click();
      assert.ok(w.document.querySelector(panel + '.open'), id + ' opens its own interior');
      w.close();
      const before = read(w,'s.y');
      w.move('down');
      assert.ok(read(w,'s.y') > before, id + ' can walk away');
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  }
});

test('short landscape views frame both wetland doors and ease back to normal centering', () => {
  // World units on a landscape phone: roughly 40 of the 135 map units fit vertically.
  const viewHeight = 40, hintMargin = 4, playerHeight = 8;
  for (const building of Life.buildings.filter(b => b.region === 'wetland')) {
    const footY = building.y + 2;
    const cameraAt = x => Life.wetlandCameraTop(x,footY,viewHeight,hintMargin);
    const farX = building.x + 30;
    let lastTop = cameraAt(farX);
    assert.equal(lastTop, footY-viewHeight/2, building.id + ' distant road stays centered');
    for (let x = farX-.5; x >= building.x; x -= .5) {
      const top = cameraAt(x);
      assert.ok(Math.abs(top-lastTop) <= .5, building.id + ' camera jumps near x=' + x);
      lastTop = top;
    }
    const roof = building.y - building.h;
    assert.ok(roof-lastTop >= hintMargin-.01, building.id + ' sign and roof clear the hint');
    assert.ok(footY-playerHeight >= lastTop && footY < lastTop+viewHeight, building.id + ' player stays in view');
  }
});

for (const [place,oldX,oldY] of [['shop frontage',168,31], ['former house door',64,83]]) {
  test('a wetland save at the ' + place + ' resumes on connected dry ground', () => {
    const {boot,seed,read,saveKey} = require('./game-harness.cjs');
    const saved = {...seed(),mapRegion:'wetland',x:oldX,y:oldY,soundEnabled:false};
    assert.equal(Mountain.walkable(oldX,oldY,'wetland'), false);
    const app = boot(saved);
    try {
      const w = app.window;
      const {x,y} = read(w,'({x:s.x,y:s.y})');
      assert.ok(Mountain.walkable(x,y,'wetland'));
      assert.ok(Math.hypot(x-oldX,y-oldY) <= 12, 'resume on a nearby path');
      const exits = ['left','right','up','down'].filter(direction => {
        const next = wetlandMove(x,y,direction,1);
        return next.x !== x || next.y !== y;
      });
      assert.ok(exits.length >= 2, 'recovered feet can move along the road');
      w.save();
      const updated = JSON.parse(w.localStorage.getItem(saveKey));
      assert.equal(updated.mapRegion,'wetland');
      assert.equal(updated.money,saved.money);
      assert.equal(updated.caught.funa,saved.caught.funa);
      assert.deepEqual(app.errors, []);
    } finally { app.dispose(); }
  });
}
