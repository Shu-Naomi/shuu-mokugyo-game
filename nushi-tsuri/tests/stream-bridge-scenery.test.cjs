'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const Scenes = require('../scene-layers-252-107.js');
const Art = require('../layered-scenery.js');
const Cast = require('../pixel-cast.js');

test('bridge boots stay on the deck and every cast distance lands in painted moving water in both views', async () => {
  for (const view of ['upstream', 'downstream']) {
    const scene = Scenes.get('surface-stream-bridge-' + view);
    const image = await loadImage(path.join(__dirname, '..', scene.source));
    assert.equal(image.width / image.height, scene.castGround.aspect);
    const width = 600, height = 300;
    const ctx = createCanvas(width, height).getContext('2d');
    ctx.drawImage(image, 0, 0, width, height);
    const labels = Art.partition(ctx.getImageData(0, 0, width, height), scene);
    const water = scene.parts.findIndex(part => part.surfaceMotion === 'river') + 1;
    assert.ok(water > 0);
    for (let step = 0; step <= 100; step++) {
      const progress = step / 100 * (scene.castLane.length - 1);
      const i = Math.min(scene.castLane.length - 2, Math.floor(progress));
      const [x, y] = scene.castLane[i].map((value, axis) =>
        value + (scene.castLane[i + 1][axis] - value) * (progress - i));
      const pixel = Math.floor(y * height / 100) * width + Math.floor(x * width / 100);
      assert.equal(labels[pixel], water, view + ' cast distance ' + step);
    }
    assert.ok(!labels.subarray(Math.floor(height * .74) * width).includes(water),
      view + ' railing and bridge planks remain still');
    for (const [w, h] of [[1536,622],[844,346],[667,300]]) {
      const feet = Cast.layout(w, h, scene.castGround).ground;
      assert.ok(feet.x > .35 * w && feet.x < .55 * w);
      assert.ok(feet.y > .9 * h && feet.y < .99 * h);
    }
  }
});
