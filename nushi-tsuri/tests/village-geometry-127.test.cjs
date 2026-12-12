'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot, seed, read} = require('./game-harness.cjs');
const ref = require('./fixtures/current-game-scripts.cjs').load('village-reference');

// Source pixels on village-shop-signs-v252-73.png. Sample the whole route,
// including the shoulders beside the entrance and both ends of the bridge.
test('village lanes, shop steps and the two beach approaches remain connected', () => {
  for (const [from, to] of [
    [[1499,329],[1499,390]], // shrine to cherry lane
    [[1405,480],[1405,538]], // east of Sam, before the practice pond
    [[1390,412],[1390,443]], // gap between shrine fences
    [[969,487],[969,531]], [[545,486],[545,525]], // diner and greengrocer
    [[327,421],[340,443]], // outside the sloping race fence
    [[630,528],[796,528]], // stone bridge deck
    [[336,560],[336,642]], [[610,717],[573,764]], // stairs and river mouth
  ]) {
    const a=ref.point(from), b=ref.point(to);
    assert.ok(ref.segment(...a,...b) && ref.segment(...b,...a), from+' to '+to);
  }
  for (const [a,b] of Object.values(ref.npc.residentRoutes)) {
    assert.ok(ref.segment(...a,...b),'resident lane '+a);
  }
});

test('the bridge parapet, shrine, rock ridge and harbor objects support no feet', () => {
  for (const pixel of [
    [95,345], [405,470], [550,589], [265,586], [491,656], [445,696],
    [660,550], [710,546], [818,578], [1204,389], [1393,370], [1453,382],
    [950,630], [1490,738], [1650,531],
  ]) {
    assert.equal(ref.walkable(...ref.point(pixel)),false,'solid '+pixel);
  }
  assert.equal(ref.water(...ref.point([710,546])),null,'the rail is not a fishing spot');
  assert.equal(ref.segment(...ref.point([454,602]),...ref.point([454,682])),false);
});

test('an existing save on the ridge resumes nearby and movement stays on the painted side lane', () => {
  const state={...seed(),...ref.anchor(265,586),mapRegion:'village',
    referenceVillageLayout:'source-11016-1',soundEnabled:false};
  const app=boot(state,{}, {url:'http://localhost/nushi-tsuri/?villageReference=1'});
  try {
    const w=app.window;
    const [x,y]=read(w,'[s.x,s.y]');
    assert.ok(ref.walkable(x,y) && Math.hypot(x-state.x,y-state.y)<4);
    const start=ref.anchor(1405,480);
    w.eval('Object.assign(s,'+JSON.stringify(start)+');render()');
    for (const d of ['down','down','up','up']) {
      const before=read(w,'[s.x,s.y]');
      w.move(d);
      const after=read(w,'[s.x,s.y]');
      assert.ok(ref.segment(...before,...after));
      assert.ok(Math.abs(after[1]-before[1]-(d==='down'?4:-4))<1e-8);
    }
    assert.deepEqual(read(w,'[s.money,s.caught]'),[state.money,state.caught]);
    assert.deepEqual(app.errors,[]);
  } finally {app.dispose();}
});
