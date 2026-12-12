'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const M = require('./fixtures/current-game-scripts.cjs').load('mountain-region');

// Foot positions measured on the rendered field, independent of the trail data.
function crossing(region, x, y, direction, endX, endY) {
  const opposite = {left:'right', right:'left', up:'down', down:'up'};
  assert.deepEqual(M.moveTarget(x,y,direction,4,region), {x:endX,y:endY}, region+' approach');
  assert.deepEqual(M.moveTarget(endX,endY,opposite[direction],4,region), {x,y}, region+' return');
}

test('the west-bank dirt path winds around the rock and the northern forest is solid', () => {
  crossing('stream',76,94,'down',76,98);
  crossing('stream',79,108,'left',75,108);
  crossing('stream',74,111,'down',74,115);
  crossing('stream',65,119,'down',65,123);
  for (const [x,y] of [[55,22],[95,26],[160,80],[162,105],[82,97]]) {
    assert.equal(M.walkable(x,y,'stream'),false,'forest or rock at '+[x,y]);
  }
  assert.equal(M.fishingWater(74,111,'right','stream')?.type,'stream');
  assert.equal(M.fishingWater(164,96,'right','stream')?.type,'marsh');
});

test('all four small marsh ledges accept a step from shore, allow a cast and stop before water', () => {
  for (const [x,y,direction,tx,ty] of [
    [45,93,'right',49,93], [53,34,'down',53,38],
    [108,109,'up',108,105], [157,108,'up',157,104],
  ]) {
    const region = 'mountainMarsh';
    crossing(region,x,y,direction,tx,ty);
    assert.equal(M.waterType(tx,ty,region),null);
    assert.equal(M.onBridge(tx,ty,region),false,'keep the central deck casting rules separate');
    const cast = M.fishingWater(tx,ty,direction,region);
    assert.equal(cast?.type,'highMarsh');
    assert.equal(M.walkable(cast.x,cast.y,region),false);
    const end = M.moveTarget(tx,ty,direction,4,region);
    assert.ok(Math.hypot(end.x-tx,end.y-ty)<4);
  }
  const ridge = M.regions.mountainPond.landmarks.find(p=>p.id==='marsh');
  assert.ok(M.walkable(ridge.x,ridge.y,'mountainPond'));
  assert.equal(M.exitAt(ridge.x,ridge.y,'mountainPond')?.region,'mountainMarsh');
  const back = M.exitAt(48,128,'mountainMarsh');
  assert.equal(back?.region,'mountainPond');
  assert.ok(M.walkable(back.x,back.y,back.region));
  assert.equal(M.exitAt(back.x,back.y,back.region),null);
});

test('wetland banks end at reeds and cave entrance columns keep a clear central passage', () => {
  for (const [x,y] of [[106,4],[105,32],[123,38],[111,92],[115,117],[83,124]]) {
    assert.equal(M.walkable(x,y,'wetland'),false,'reed bed at '+[x,y]);
  }
  crossing('wetland',110,58,'right',114,58);
  crossing('cave',219,27,'right',223,27);
  crossing('cave',120,128,'up',120,124);
  for (const [x,y] of [[113,126],[126,125],[171,20]]) {
    assert.equal(M.walkable(x,y,'cave'),false,'column at '+[x,y]);
  }
  assert.equal(M.exitAt(120,128,'cave')?.region,'stream');
});

test('the revised banks leave no isolated walkable cells on the whole-unit grid', () => {
  const width = M.width, height = M.height;
  for (const region of ['stream','mountainMarsh','wetland','cave']) {
    const remaining = new Uint8Array(width*height);
    for (let y=2; y<=height-2; y++) for (let x=2; x<=width-2; x++) {
      remaining[y*width+x] = M.walkable(x,y,region);
    }
    const {x,y} = M.regions[region].entry;
    const queue = [y*width+x];
    assert.equal(remaining[queue[0]],1,region+' entry');
    remaining[queue[0]] = 0;
    for (let i=0; i<queue.length; i++) {
      for (const step of [-1,1,-width,width]) {
        const next = queue[i]+step;
        if (!remaining[next]) continue;
        remaining[next] = 0;
        queue.push(next);
      }
    }
    const lost = remaining.indexOf(1);
    assert.equal(lost,-1,region+' isolated foot position at '+[lost%width,Math.floor(lost/width)]);
  }
});
