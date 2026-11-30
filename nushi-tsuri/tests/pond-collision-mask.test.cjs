const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {createCanvas, loadImage} = require('@napi-rs/canvas');
const mask = require('./fixtures/current-game-scripts.cjs').load('pond-collision');

const root = path.join(__dirname, '..');
const xWorld = px => px * 240 / mask.width;
const yWorld = py => py * 135 / mask.height;

test('all runtime spans match the editable native mask, including the first and last pixel of each run', async () => {
  const [master, backdrop] = await Promise.all([
    loadImage(path.join(root, mask.asset)),
    loadImage(path.join(root, 'assets/pass-pond-v252-51.png')),
  ]);
  assert.deepEqual([mask.width, mask.height], [backdrop.width, backdrop.height]);
  assert.deepEqual([master.width, master.height], [mask.width, mask.height]);
  const ctx = createCanvas(mask.width, mask.height).getContext('2d');
  ctx.drawImage(master, 0, 0);
  const rgba = ctx.getImageData(0, 0, mask.width, mask.height).data;
  const colours = {obstacle:0x3c2748, ground:0x51da7a, water:0x4288cc, bridge:0xe8b74c, pier:0xf58f45};
  const seen = new Set();
  let covered = 0;
  mask.forEachSpan((y, left, right, kind) => {
    assert.equal(y * mask.width + left, covered);
    assert.ok(right > left && right <= mask.width);
    assert.equal(mask.kindAtPixel(left, y), kind);
    assert.equal(mask.kindAtPixel(right - 1, y), kind);
    for (let x = left; x < right; x++) {
      const i = (y * mask.width + x) * 4;
      const rgb = (rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2];
      if (rgb !== colours[kind] || rgba[i + 3] !== 255) assert.fail('Rebuild pond collision after painting the master at ' + x + ',' + y);
    }
    seen.add(kind);
    covered += right - left;
  });
  assert.equal(covered, mask.width * mask.height);
  // This painting includes neither an artificial bridge nor a dock.
  assert.deepEqual([...seen].sort(), ['ground', 'obstacle', 'water']);
});

test('foot samples match dirt bends, shoreline stone, a pine base, open water and the connected road behind its canopy', () => {
  for (const [x, y] of [[289,506], [786,158], [548,640], [742,691], [1107,656]]) {
    assert.equal(mask.kindAtPixel(x, y), 'obstacle');
    assert.equal(mask.walkable(xWorld(x + .5), yWorld(y + .5)), false);
  }
  for (const [x, y] of [[1385,108], [1386,108], [1390,109]]) assert.equal(mask.kindAtPixel(x, y), 'ground');
  assert.equal(mask.kindAt(120, 60), 'water');
  assert.equal(mask.walkable(120, 60), false);
  assert.equal(mask.walkableSegment(107,18,117.3,18), true);
  for (const [x, y] of [[120,128], [212,10], [227,75]]) assert.equal(mask.walkable(x, y), true);
  assert.equal(mask.walkable(227, 72), false);
  assert.equal(mask.walkableSegment(25,62,218,67), false, 'a clear endpoint cannot permit a sweep across the lake');
  for (const x of [NaN, Infinity, -1, 241]) assert.equal(mask.walkableSegment(120,128,x,130), false);
});

test('a diagonal cannot cut through a blocked pixel corner in either direction', () => {
  const x = 837, y = 150;
  assert.equal(mask.kindAtPixel(x, y), 'ground');
  assert.equal(mask.kindAtPixel(x + 1, y + 1), 'ground');
  assert.ok(mask.kindAtPixel(x + 1, y) !== 'ground' || mask.kindAtPixel(x, y + 1) !== 'ground');
  const a = [xWorld(x + .5), yWorld(y + .5)];
  const b = [xWorld(x + 1.5), yWorld(y + 1.5)];
  assert.equal(mask.walkableSegment(...a, ...b), false);
  assert.equal(mask.walkableSegment(...b, ...a), false);
});
