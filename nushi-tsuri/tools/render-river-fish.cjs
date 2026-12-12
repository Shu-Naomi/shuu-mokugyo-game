// Run from nushi-tsuri after installing the tests/package.json dependencies.
// node tools/render-river-fish.cjs iwana /tmp/fish stream .52 0
// Exports transparent portraits and a synchronized strip of one full stroke
// (old atlas above, body plan below), without spawning a browser or a save.
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const testRequire = createRequire(require.resolve('../tests/package.json'));
const {createCanvas, loadImage} = testRequire('@napi-rs/canvas');
const Art = require('../tests/fixtures/current-fish-art.cjs');
const River = require('../tests/fixtures/current-game-scripts.cjs').load('river-fish');

async function render([id, directory, water = 'stream', effort = '.52', angle = '0']) {
  const drive = Number(effort), heading = Number(angle);
  if (!River.supports(id) || !directory || !['tank', 'stream', 'deep'].includes(water)
      || !(drive >= 0 && drive <= 1 && heading >= 0 && heading <= 6)) {
    throw Error('Expected species, output directory, [tank|stream|deep], [drive 0..1], [heading 0..6]');
  }
  const images = new Map();
  for (const file of Art.assets(id)) images.set(file, await loadImage(path.join(__dirname, '..', file)));
  const lookup = file => images.get(file), base = lookup(Art.species[id].asset);
  const w = 448, h = 224, count = 12;
  const ctx = createCanvas(w, h).getContext('2d');
  const strip = createCanvas(w * count, h * 2).getContext('2d');
  fs.mkdirSync(directory, {recursive: true});
  const save = (canvas, suffix) => fs.writeFileSync(path.join(directory, id + '-' + suffix + '.png'), canvas.toBuffer('image/png'));
  Art.drawPortrait(ctx, base, id);
  save(ctx.canvas, 'legacy');
  River.draw(ctx, id, {portrait: true});
  save(ctx.canvas, 'portrait');
  for (let i = 0; i < count; i++) {
    const swimFrame = i * 8 / count;
    const cells = heading ? 7 : 8, frame = heading || swimFrame;
    const anchored = water !== 'tank';
    const pose = Art.pose(id, cells, frame, anchored);
    const lip = anchored ? Art.fightLip(id, pose) : pose.target;
    ctx.clearRect(0, 0, w, h);
    Art.draw(ctx, base, id, cells, frame, lookup, {swimFrame, swimDrive: anchored ? drive : undefined});
    strip.drawImage(ctx.canvas, i * w, 0);
    River.draw(ctx, id, {water, drive, heading: pose.heading || 0, phase: swimFrame * Math.PI / 4, lip, jaw: pose.jaw});
    strip.drawImage(ctx.canvas, i * w, h);
  }
  save(strip.canvas, 'stroke');
}
render(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
