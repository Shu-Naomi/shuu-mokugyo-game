const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot, seed, read, saveKey } = require('./game-harness.cjs');
const scripts = require('./fixtures/current-game-scripts.cjs');
const pond = scripts.load('pond-collision');
const mountain = scripts.load('mountain-region');
const previous = require('../mountain-region-252-101.js');
const region = 'mountainPond';
const atPond = (x, y) => ({...seed(), mapRegion:region, x, y, dogFollowing:true,
  soundEnabled:false, money:4289, caught:{funa:7}, gameMinutes:600});

test('a saved foot on a former bank corridor resumes on nearby land and the settled save is stable', () => {
  const original = atPond(38,62);
  assert.ok(previous.walkable(original.x, original.y, region));
  assert.equal(pond.kindAt(original.x,original.y),'obstacle');
  const first = boot(original);
  let saved, settled;
  try {
    const w = first.window;
    settled = read(w,'[s.x,s.y]');
    assert.ok(Math.hypot(settled[0]-original.x, settled[1]-original.y) < 16);
    assert.ok(pond.walkable(...settled));
    assert.deepEqual(read(w,'[s.mapRegion,s.money,s.caught,s.gameMinutes]'),
      [region,original.money,original.caught,original.gameMinutes]);
    const dog = read(w,'ensureDogWorldPosition()');
    assert.ok(pond.walkableSegment(...settled,dog.x,dog.y));
    w.save();
    saved = JSON.parse(w.localStorage.getItem(saveKey));
    assert.deepEqual(first.errors,[]);
  } finally {first.dispose();}
  const resumed = boot(saved);
  try {
    assert.deepEqual(read(resumed.window,'[s.x,s.y]'),settled);
    assert.deepEqual(resumed.errors,[]);
  } finally {resumed.dispose();}
});

test('on quick turns the player snaps to each step and the companion follows the bend without crossing the cliff', () => {
  const start=[186,34], corner=[190,34], end=[190,38];
  assert.ok(pond.walkableSegment(...start,...corner));
  assert.ok(pond.walkableSegment(...corner,...end));
  assert.equal(pond.walkableSegment(...start,...end),false);
  const app = boot(atPond(...start)), w = app.window;
  try {
    assert.equal(w.isWalkableWorldSegment(...start,...end),false);
    for (const id of ['player','dog']) {
      const node = w.document.createElement('div');
      node.id = id;
      let frames;
      node.animate = keyframes => {
        frames = keyframes;
        return {cancel(){},effect:{getComputedTiming:()=>({progress:.15})}};
      };
      for(const [px,py] of [start,corner,end]){
        w.placeFieldFeet(node,px/2.4,py/1.35);
        if(id==='player'){
          assert.equal(frames,undefined,'the camera-followed player never tweens across a bend');
          assert.equal(node.style.left,px/2.4+'%');
          assert.equal(node.style.top,py/1.35+'%');
        }
      }
      if(id==='player')continue;
      assert.equal(frames.length,3);
      const path=Array.from(frames,f=>[parseFloat(f.left)*2.4,parseFloat(f.top)*1.35]);
      for(let i=1;i<path.length;i++) assert.ok(pond.walkableSegment(...path[i-1],...path[i]));
      assert.deepEqual(path[1],corner);
    }
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});

test('shore casting, the house and the two exits each have independent triggers', () => {
  const dry=[120,122];
  assert.ok(pond.walkable(...dry));
  assert.equal(mountain.fishingWater(...dry,'up',region),null);
  for(const [x,y,facing,away] of [[41,51,'down','up'],[93,30,'down','up'],
    [202,79,'left','right'],[120,104,'up','down']]){
    const water=mountain.fishingWater(x,y,facing,region);
    assert.equal(water?.type,'highPond');
    assert.equal(water.zone,'lake');
    assert.equal(pond.kindAt(water.x,water.y),'water');
    assert.equal(mountain.fishingWater(x,y,away,region),null);
    assert.equal(mountain.exitAt(x,y,region),null);
  }
  const life=scripts.load('world-life');
  assert.equal(life.nearby({...atPond(227,75),direction:'up'})?.id,'pond-house');
  assert.equal(life.nearby({...atPond(227,75),direction:'left'}),null);
  assert.equal(mountain.exitAt(120,128,region)?.region,'stream');
  assert.equal(mountain.exitAt(218,7,region)?.region,'mountainMarsh');
});

test('the pond remains selectable in the field guide with its original illustrated outline', () => {
  const app=boot(atPond(120,128)), w=app.window, doc=w.document;
  try {
    w.open('record');
    doc.querySelector('#fishdexFieldGuide').click();
    assert.ok(doc.querySelector('#fieldGuide.open'));
    doc.querySelector('[data-guide-place="pond-house"]').click();
    doc.querySelector('[data-guide-place="water-highPond"]').click();
    assert.match(doc.querySelector('#fieldGuideMap').getAttribute('aria-label'),/選択中：峠の池/);
    const outline=doc.querySelector('#fieldGuideOverlay polygon');
    assert.equal(outline.getAttribute('points'),previous.regions.mountainPond.waters.highPond.map(p=>p.join(',')).join(' '));
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
