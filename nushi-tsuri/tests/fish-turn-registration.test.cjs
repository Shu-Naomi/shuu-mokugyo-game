const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const art = require('./fixtures/current-fish-art.cjs');

test('the body passes through the frontal drawing without jumping across the aquarium', async () => {
  const ctx = createCanvas(448, 224).getContext('2d');
  for (const id of ['ainame', 'madai', 'shirogisu', 'kasago', 'koi', 'unagi', 'hoshikagami', 'namazu', 'magochi']) {
    const image = await loadImage(path.join(__dirname, '..', art.species[id].asset));
    let previous;
    for (let step = 0; step <= 96; step++) {
      const heading = step / 16;
      assert.ok(art.draw(ctx, image, id, 7, heading, () => image));
      const pixels = ctx.getImageData(0, 0, 448, 224).data;
      let mass = 0, moment = 0;
      for (let y = 0; y < 224; y += 2) {
        for (let x = 0; x < 448; x += 2) {
          if (pixels[(y * 448 + x) * 4 + 3] <= 100) continue;
          mass++;
          moment += x;
        }
      }
      assert.ok(mass > 600, id + ' keeps a visible body');
      const center = moment / mass;
      if (previous !== undefined) {
        assert.ok(Math.abs(center - previous) < 14, id + ' jumped at heading ' + heading);
      }
      previous = center;
      const [u, v] = art.pose(id, 7, heading).target;
      const lip = ctx.getImageData(Math.round(u * 448) - 5, Math.round(v * 224) - 5, 11, 11).data;
      assert.ok(lip.some((value, n) => n % 4 === 3 && value > 100), id + ' lip at heading ' + heading);
    }
  }
});

test('the hook follows each species continuously through all 97 displayed yaw samples', () => {
  for (const id of Object.keys(art.species)) {
    let previous = art.pose(id, 7, 0).target;
    for (let step = 1; step <= 96; step++) {
      const heading = step / 16;
      const target = art.pose(id, 7, heading).target;
      const distance = Math.hypot((target[0] - previous[0]) * 448, (target[1] - previous[1]) * 224);
      assert.ok(distance < 5, id + ' hook jumped at heading ' + heading + ' by ' + distance + ' pixels');
      previous = target;
    }
  }
});

test('older atlases with transparent padding keep the hook on painted mouth pixels', async () => {
  const ctx = createCanvas(448, 224).getContext('2d');
  for (const [id, heading] of [['sayori', .75], ['mahaze', 4.75], ['medaka', 5], ['herabuna', 0]]) {
    const image = await loadImage(path.join(__dirname, '..', art.species[id].asset));
    assert.ok(art.draw(ctx, image, id, 7, heading, () => image, {swimFrame: 2}));
    const [x, y] = art.pose(id, 7, heading).target;
    const pixels = ctx.getImageData(Math.round(x * 448) - 2, Math.round(y * 224) - 2, 5, 5).data;
    assert.ok(pixels.some((value, n) => n % 4 === 3 && value >= 150), id + ' lip at heading ' + heading);
  }
});
