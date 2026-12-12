const assert = require('node:assert/strict');

// Observe the arguments passed to the two painters. The memoization key is
// private to each painter and procedural fish do not use atlas cells.
module.exports = function watchFishHeading(w) {
  const last = new WeakMap();
  const art = w.ShuFishArt, river = w.ShuRiverFish;
  w.ShuFishArt = {...art, draw(ctx, image, id, cells, frame, ...rest) {
    const result = art.draw(ctx, image, id, cells, frame, ...rest);
    if (result !== false) last.set(ctx.canvas, {id, cells, frame});
    return result;
  }};
  w.ShuRiverFish = {...river, draw(ctx, id, pose) {
    const result = river.draw(ctx, id, pose);
    if (result !== false) last.set(ctx.canvas, {id, heading:pose.heading});
    return result;
  }};
  return (canvas, id, turning, expectedFrame) => {
    const painted = last.get(canvas);
    assert.equal(painted?.id, id, id+' painted on the intended canvas');
    if (river.supports(id)) {
      const heading = turning ? Math.round(expectedFrame*16)/16 : 0;
      assert.equal(painted.heading, heading, id+' projected heading');
    } else {
      assert.equal(painted.cells===7, turning, id+' turn sheet');
      if (turning) assert.equal(painted.frame, expectedFrame, id+' turn frame');
    }
  };
};
