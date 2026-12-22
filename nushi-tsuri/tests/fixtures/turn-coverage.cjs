const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const Art = require('./current-fish-art.cjs');
const additions = require('./current-game-scripts.cjs').load('fish-additions');

async function loadTurnCoverage() {
  const areas = new Map();
  for (const id of ['kanehira', 'tachiuo', 'onagazame']) {
    const image = await loadImage(path.resolve(__dirname, '../..', Art.species[id].asset));
    const areasAtHeading = new Map();
    for (const heading of [2, 3, 4]) {
      const [x, y, width, height] = additions.art[id].boxes[heading];
      const ctx = createCanvas(width, height).getContext('2d');
      ctx.drawImage(image, x, y, width, height, 0, 0, width, height);
      const pixels = ctx.getImageData(0, 0, width, height).data;
      let occupied = 0;
      for (let i = 3; i < pixels.length; i += 4) if (pixels[i] > 100) occupied++;
      areasAtHeading.set(heading, occupied * Art.scaleFor(id) ** 2);
    }
    areas.set(id, areasAtHeading);
  }
  return (id, heading, visible) => {
    const note = id + '/' + heading + ' complete silhouette (' + visible + ' pixels)';
    // The thresher's long tail passes behind its body. Use the atlas for
    // the full interval where the frontal cell is the nearest authored view.
    const frontalRange = id === 'onagazame' ? .5 : .25;
    if (!areas.has(id) || !Number.isFinite(heading) || Math.abs(heading - 3) > frontalRange) {
      assert.ok(visible > 3500, note);
      return;
    }
    // These fish have a small frontal silhouette. Compare their
    // painted area against the original atlas at the same angle. Intermediate
    // articulated views can foreshorten beyond a straight area interpolation.
    const samples = areas.get(id);
    const from = Math.floor(heading), to = Math.ceil(heading), mix = heading - from;
    const expected = samples.get(from) * (1 - mix) + samples.get(to) * mix;
    const tolerance = heading === 3 ? .03 : .15;
    assert.ok(visible > 2000 && Math.abs(visible / expected - 1) < tolerance, note);
  };
}
module.exports = {loadTurnCoverage};
