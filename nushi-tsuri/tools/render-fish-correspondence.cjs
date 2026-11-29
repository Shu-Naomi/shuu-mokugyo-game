// Render the same two registered views sampled by the v252-103 battle renderer.
// generate-fish-correspondence.py invokes this offline. No game state is needed.
const fs = require('node:fs');
const path = require('node:path');
const {compileFunction} = require('node:vm');
const {createRequire} = require('node:module');

const game = path.resolve(__dirname, '..');
const testRequire = createRequire(path.join(game, 'tests', 'package.json'));
const {createCanvas, loadImage} = testRequire('@napi-rs/canvas');
const renderer = path.join(game, 'fish-art-252-103.js');
const runtime = {
  ShuFishAdditions: require('../fish-additions-252-99.js'),
  ShuFishMotion: require('../fish-motion-252-102.js'),
};
const source = fs.readFileSync(renderer, 'utf8');
const marker = '  return Object.freeze({species,aquarium,fightVariants';
if (!source.includes(marker)) throw Error('Cannot locate the renderer export');
const offlineView = `
  function paintProjectedView(ctx, image, id, index, first) {
    const count = native[id]?.dense ? 24 : 6;
    const p = pose(id, 7, (index + .5) * 6 / count);
    function mesh(frame) {
      const cell = pose(id, 7, frame);
      return cellMesh(ctx, image, id, cell.cell, cell.flip);
    }
    const pixels = ctx.createImageData(448, 224);
    const words = new Uint32Array(pixels.data.buffer, pixels.data.byteOffset, 448 * 224);
    projectFightView(words, mesh(p.from), mesh(p.to), p, 0, first);
    ctx.putImageData(pixels, 0, 0);
    return {count, lip: [p.target[0] * 448, p.target[1] * 224]};
  }
`;
const withOfflineView = source.replace(marker, offlineView + marker.replace('{species', '{paintProjectedView,species'));
compileFunction(withOfflineView, ['globalThis', 'module'], {filename:renderer})(runtime, undefined);

async function render(folder) {
  const art = runtime.ShuFishArt;
  const ctx = createCanvas(448, 224).getContext('2d');
  const images = new Map();
  const manifest = {};
  const species = Object.keys(art.species).sort();
  for (const name of species) {
    if (['ishidai', 'tenagaebi', 'zarigani'].includes(name)) continue;
    // Dedicated Aji turns use their own sheet. Its ordinary atlas is still
    // the source for the shared fallback and the other display contexts.
    const id = name === 'aji' ? name : art.fightVariants[name] || name;
    const asset = art.assets(id)[0];
    if (!images.has(asset)) images.set(asset, await loadImage(path.join(game, asset)));
    const image = images.get(asset);
    const pairs = [];
    for (let index = 0, count = 1; index < count; index++) {
      const pair = {};
      for (const [key, first] of [['a', true], ['b', false]]) {
        const pose = art.paintProjectedView(ctx, image, id, index, first);
        count = pose.count;
        pair.lip = pose.lip;
        pair[key] = path.join(folder, id + '-' + index + '-' + key + '.png');
        fs.writeFileSync(pair[key], ctx.canvas.toBuffer('image/png'));
      }
      pairs.push(pair);
    }
    manifest[id] = pairs;
  }
  fs.writeFileSync(path.join(folder, 'pairs.json'), JSON.stringify(manifest));
}
const folder = path.resolve(process.argv[2]);
fs.mkdirSync(folder, {recursive:true});
render(folder).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
