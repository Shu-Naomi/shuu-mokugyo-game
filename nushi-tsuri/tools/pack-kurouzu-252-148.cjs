// node tools/pack-kurouzu-252-148.cjs <directory containing 00.png ... 19.png>
// Keep one copy of the skull so the eyes and scars never shimmer as the jaw moves.
const testRequire = require('node:module').createRequire(require.resolve('../tests/package.json'));
const { createCanvas, loadImage } = testRequire('@napi-rs/canvas');
const { writeFileSync } = require('node:fs');
const { join } = require('node:path');

async function pack(dir) {
  const cell = 256, top = 112, lower = cell - top;
  const sheet = createCanvas(5 * cell, top + 4 * lower);
  const c = sheet.getContext('2d');
  for (let i = 0; i < 20; i++) {
    const image = await loadImage(join(dir, String(i).padStart(2, '0') + '.png'));
    if (image.width !== cell || image.height !== cell) throw Error('Expected 256x256 renders');
    if (i === 19) c.drawImage(image, 0, 0, cell, top, 0, 0, cell, top);
    c.drawImage(image, 0, top, cell, lower, (i % 5) * cell, top + Math.floor(i / 5) * lower, cell, lower);
  }
  writeFileSync(join(__dirname, '../assets/kurouzu-strike-252-148.webp'), sheet.toBuffer('image/webp', 94));
}
pack(process.argv[2]);
