const {test} = require('node:test');
const assert = require('node:assert/strict');
const {boot} = require('./game-harness.cjs');

// Percent coordinates measured on the fitted 1774 × 887 garden and room.
test('shoes stop at the garden stone and pail while the full village road remains usable', () => {
  const app = boot(), w = app.window;
  try {
    for (const [x, y] of [[35,67], [82,66]]) {
      assert.equal(w.isPlayerHomePositionWalkable('exterior',x,y),false);
      let p = {x,y:75};
      for (let i=0; i<3; i++) p = w.playerHomeMoveTarget('exterior',p.x,p.y,'up');
      assert.ok(p.y>y && p.y<75 && w.isPlayerHomePositionWalkable('exterior',p.x,p.y));
      assert.equal(w.playerHomeMoveTarget('exterior',p.x,p.y,'down').y,p.y+4);
    }
    for (const y of [71,75,80]) {
      const p = w.playerHomeMoveTarget('exterior',90,y,'right');
      assert.equal(p.x,94);
      assert.equal(w.nearbyPlayerHomeEvent('exterior',p.x,p.y)?.id,'map-exit');
    }
    assert.equal(w.nearbyPlayerHomeEvent('exterior',56,72)?.id,'front-door');
    assert.equal(w.nearbyPlayerHomeEvent('exterior',70,72),null);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});

test('the bedside rug has a return route and the exposed sides of the bed and counter respond to A', () => {
  const app = boot(), w = app.window;
  try {
    let p = {x:46,y:91};
    function walk(direction,count) {
      for (let i=0; i<count; i++) {
        p = w.playerHomeMoveTarget('interior',p.x,p.y,direction);
        assert.ok(w.isPlayerHomePositionWalkable('interior',p.x,p.y));
      }
    }
    walk('up',7); walk('left',7); walk('up',1); walk('left',1); walk('up',4);
    assert.deepEqual([p.x,p.y],[14,43]);
    for (const direction of ['left','right'])
      assert.equal(w.playerHomeMoveTarget('interior',p.x,p.y,direction).x,p.x);
    assert.equal(w.nearbyPlayerHomeEvent('interior',p.x,p.y)?.id,'bed');
    walk('down',4); walk('right',1); walk('down',1); walk('right',7); walk('down',7);
    assert.deepEqual([p.x,p.y],[46,91]);
    assert.equal(w.nearbyPlayerHomeEvent('interior',46,87)?.id,'interior-door');
    for (const [x,y] of [[31,40],[22,56]])
      assert.equal(w.nearbyPlayerHomeEvent('interior',x,y)?.id,'bed');
    for (const x of [54,63,72])
      assert.equal(w.nearbyPlayerHomeEvent('interior',x,39)?.id,'kitchen');
    for (const [x,y] of [[21,45],[65,34],[46,65],[33,63],[63,54]])
      assert.equal(w.nearbyPlayerHomeEvent('interior',x,y),null);
    assert.deepEqual(app.errors,[]);
  } finally { app.dispose(); }
});
