// Run from nushi-tsuri after installing tests/package.json dependencies.
// node tools/render-river-fish.cjs iwana /tmp/fish stream all
// node tools/render-river-fish.cjs iwana /tmp/fish tank turn 6
// node tools/render-river-fish.cjs iwana /tmp/fish stream .52 0
// A numeric drive retains the original two-row, twelve-phase stroke sheet.
// A named motion adds the previous prototype between the atlas and new rows.
// Every column also exports a transparent native frame and its exact draw inputs.
const fs = require('node:fs');
const path = require('node:path');
const {createRequire} = require('node:module');
const testRequire = createRequire(require.resolve('../tests/package.json'));
const {createCanvas, loadImage} = testRequire('@napi-rs/canvas');
const Art = require('../tests/fixtures/current-fish-art.cjs');
const Previous = require('../river-fish-252-123.js');
const River = require('../river-fish-252-124.js');
const Motion = require('../river-motion-252-124.js');

const modes = ['hold', 'slow', 'cruise', 'burst', 'glide', 'turn', 'hook', 'shake', 'tired'];
const width = 448, height = 224, fps = 12;

async function render([id, directory, water = 'stream', selection = '.52', angle = '0']) {
  const drive = Number(selection), start = Number(angle);
  const stroke = selection !== '' && drive >= 0 && drive <= 1;
  if (!River.supports(id) || !directory || !['tank', 'stream', 'deep'].includes(water)
      || !(start >= 0 && start <= 6) || !(stroke || selection === 'all' || modes.includes(selection))) {
    throw Error('Expected species, output directory, [tank|stream|deep], [drive 0..1|all|' + modes.join('|') + '], [heading 0..6]');
  }
  const images = new Map();
  for (const file of Art.assets(id)) images.set(file, await loadImage(path.join(__dirname, '..', file)));
  const lookup = file => images.get(file), base = lookup(Art.species[id].asset);
  const ctx = createCanvas(width, height).getContext('2d');
  fs.mkdirSync(directory, {recursive: true});
  function save(canvas, suffix) {
    const file = id + '-' + suffix + '.png';
    fs.writeFileSync(path.join(directory, file), canvas.toBuffer('image/png'));
    return file;
  }
  Art.drawPortrait(ctx, base, id);
  save(ctx.canvas, 'legacy');
  if (Previous.draw(ctx, id, {portrait: true})) save(ctx.canvas, 'previous');
  River.draw(ctx, id, {portrait: true});
  save(ctx.canvas, 'portrait');

  for (const mode of selection === 'all' ? modes : [stroke ? 'stroke' : selection]) {
    const comparePrevious = !stroke && Previous.supports(id);
    const rows = comparePrevious ? ['atlas', 'v252-123', 'v252-124'] : ['atlas', 'v252-124'];
    const count = stroke ? 12 : fps * 2;
    const strip = createCanvas(width * count, height * rows.length).getContext('2d');
    // Snapshot the pixels before the shared painter overwrites its canvas.
    // Deferred drawImage calls can otherwise sample the next pose.
    const copy = (column, row) => strip.putImageData(ctx.getImageData(0, 0, width, height), column * width, row * height);
    const frames = [];
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1);
      const target = start > 3 ? 0 : 6;
      const heading = mode === 'turn' ? start + (target - start) * t * t * (3 - 2 * t) : start;
      const motion = stroke ? {phase: i * 2 * Math.PI / count, drive} : Motion.sample(id, mode, i / fps, heading);
      if (mode === 'turn' && target === 0) motion.turn *= -1;
      const swimFrame = (motion.phase * 4 / Math.PI) % 8;
      const cells = heading ? 7 : 8, frame = heading || swimFrame;
      const anchored = water !== 'tank';
      const pose = Art.pose(id, cells, frame, anchored);
      if (!Art.draw(ctx, base, id, cells, frame, lookup, {swimFrame, swimDrive: anchored ? motion.drive : undefined})) {
        throw Error('Atlas pose unavailable for ' + id);
      }
      const lip = anchored ? Art.fightLip(id, pose) : pose.target;
      const options = {...motion, heading: pose.heading ?? 0, lip, jaw: pose.jaw, water};
      copy(i, 0);
      if (comparePrevious) {
        Previous.draw(ctx, id, options);
        copy(i, 1);
      }
      River.draw(ctx, id, options);
      copy(i, rows.length - 1);
      const file = save(ctx.canvas, mode + '-' + String(i).padStart(2, '0'));
      frames.push({column: i, file, options});
    }
    const sheet = save(strip.canvas, mode);
    const metadata = {id, mode, sheet, rows, width, height, fps: stroke ? null : fps, frames};
    fs.writeFileSync(path.join(directory, id + '-' + mode + '.json'), JSON.stringify(metadata, null, 2) + '\n');
  }
}

render(process.argv.slice(2)).catch(error => { console.error(error.message); process.exitCode = 1; });
