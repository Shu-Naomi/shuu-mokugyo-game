'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { boot, read, seed } = require('./game-harness.cjs');
const ref = require('./fixtures/current-game-scripts.cjs').load('village-reference');

const url = 'http://localhost/nushi-tsuri/?villageReference=1';
const stored = (px, py) => ({
  ...seed(), ...ref.anchor(px, py), mapRegion: 'village',
  referenceVillageLayout: 'source-11016-1', soundEnabled: false,
});
function position(w, px, py) {
  const { x, y } = ref.anchor(px, py);
  w.eval(`s.x=${x};s.y=${y};render()`);
  assert.deepEqual(read(w, '[s.x,s.y]'), [x,y]);
}

test('field movement follows the painted dirt, harbor piers and west beach surf', () => {
  const app = boot(stored(867,605), {}, { url }), w = app.window;
  try {
    // This test checks footing, not the random dog-forage cutscene that pauses walking.
    w.Math.random = () => 0.99;
    const cases = [
      [867,605,'up'],   // intersection between bridge, diner and harbor
      [1110,393,'up'],  // dirt along the west side of the main shrine
      [1190,695,'right'], // small wooden landing at the central quay
      [394,370,'up'],   // road east of Dan
    ];
    for (const [px,py,dir] of cases) {
      position(w,px,py);
      const before = read(w,'[s.x,s.y]');
      w.move(dir);
      const after = read(w,'[s.x,s.y]');
      assert.ok(Math.abs(Math.hypot(after[0]-before[0],after[1]-before[1])-4)<1e-8,
        `full ${dir} stride at painted ground ${px},${py}`);
    }
    // Approach from both the ferry NPC and its slightly offset landing point.
    // Each sequence follows only the dry capstones, around the harbor pocket.
    for (const [startX,route] of [
      [1430,'RRDRRDDLD'],[1455,'RDRRDDLD'],
    ]) {
      position(w,startX,625);
      for (const turn of route) w.move({R:'right',D:'down',L:'left'}[turn]);
      const [x,y] = read(w,'[s.x,s.y]');
      assert.ok(ref.inside(x,y,ref.rect(1440,1500,710,749)), 'reached the eastern pier from '+startX);
    }
    position(w,400,737);
    w.move('down');
    const shore = read(w,'[s.x,s.y]');
    assert.ok(shore[1] > ref.anchor(400,737).y);
    assert.ok(shore[1] < ref.anchor(400,753).y);
    w.move('down');
    assert.deepEqual(read(w,'[s.x,s.y]'),shore);
    assert.equal(w.waterZoneAtWorld(...ref.point([400,766])),'sea');
    assert.equal(w.waterZoneAtWorld(...shore),null);
    for (const [px,py] of [[210,385],[259,385],[400,766],[1550,650],[1235,678],[1500,510]]) {
      assert.equal(w.isWalkableWorld(...ref.point([px,py])),false,`water at ${px},${py}`);
    }
    for (const [px,py] of [[236,385],[710,526],[1035,782],[1235,695],[1500,730],[1530,678]]) {
      assert.equal(w.isWalkableWorld(...ref.point([px,py])),true,`bridge or pier at ${px},${py}`);
    }
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('existing village saves on the old surf move to dry footing and retain their progress', () => {
  const saved = stored(400,766), app = boot(saved, {}, { url }), w = app.window;
  try {
    const restored = read(w,'[s.x,s.y]');
    assert.notDeepEqual(restored,[saved.x,saved.y]);
    assert.ok(Math.hypot(restored[0]-saved.x,restored[1]-saved.y)<5);
    assert.equal(w.isWalkableWorld(...restored),true);
    assert.equal(w.waterZoneAtWorld(...restored),null);
    assert.equal(read(w,'s.money'),saved.money);
    assert.deepEqual(read(w,'s.caught'),saved.caught);
    assert.deepEqual(read(w,'Object.fromEntries(Object.entries(s.baits).filter(([,count]) => count > 0))'),saved.baits);
    const deep = ref.anchor(1240,900);
    assert.deepEqual(read(w,`nearestWalkableWorld(${deep.x},${deep.y},0)`),
      {x:ref.exits.home.return.x,y:ref.exits.home.return.y});
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});
