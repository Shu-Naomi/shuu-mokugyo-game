const { test } = require('node:test');
const assert = require('node:assert/strict');
const { createHash } = require('node:crypto');
const path = require('node:path');
const { createCanvas, loadImage } = require('@napi-rs/canvas');
const { boot, seed } = require('./game-harness.cjs');
const art = require('./fixtures/current-fish-art.cjs');
const scripts = require('./fixtures/current-game-scripts.cjs');
const { silhouette } = require('./projected-fish-silhouette.cjs');

const trips = [
  { id: 'itachizame', period: 'evening', gear: 'liveMinnow', spots: ['offshore-west-deep'] },
  { id: 'onagazame', period: 'morning', gear: 'silverSpoon', spots: ['offshore-east-mid', 'offshore-east-deep'] },
  { id: 'torafuzame', period: 'night', gear: 'crab', spots: ['offshore-cove-mid', 'offshore-cove-shallow'] },
  { id: 'shumokuzame', period: 'day', gear: 'liveMinnow', spots: ['offshore-west-mid', 'offshore-east-deep'] },
  { id: 'nishiondenzame', period: 'night', gear: 'liveMinnow', spots: ['offshore-east-deep'] },
];

test('each island shark occurs only in its specified waters and its recommended gear can draw it', () => {
  const game = boot({ ...seed(), caught: {}, gameMinutes: 1320 });
  try {
    const get = game.window.eval(`(trip => {
      const id = trip.spots[0], depth = id.endsWith('-deep') ? 84 : 49;
      const spot = fishingSpotById(id);
      const lure = trip.gear === 'silverSpoon';
      battle = { method: lure ? 'lure' : 'bait', lure: lure ? trip.gear : null };
      const candidates = (distance, at, period) =>
        fishingCandidates(distance, at, period, lure ? null : trip.gear, lure ? null : 'large');
      const occupied = fishingSpots.filter(at => {
        const range = { shallow: 20, mid: 49, deep: 84 }[at.depth];
        return ['morning', 'day', 'evening', 'night'].some(period =>
          candidates(range, at, period).some(c => c.fish.id === trip.id && c.weight > 0));
      }).map(at => at.id).sort();
      const chance = period => {
        const choices = candidates(depth, spot, period);
        const target = choices.find(c => c.fish.id === trip.id);
        return (target?.weight || 0) / choices.reduce((sum, c) => sum + c.weight, 0);
      };
      return { occupied, preferred: chance(trip.period), daylight: chance('day') };
    })`);
    for (const trip of trips) {
      const stats = JSON.parse(JSON.stringify(get(trip)));
      assert.deepEqual(stats.occupied, [...trip.spots].sort(), trip.id);
      assert.ok(stats.preferred > 0 && stats.preferred < 1, trip.id + ' ordinary weighted cast');
      if (trip.id === 'nishiondenzame') {
        assert.ok(stats.preferred < .01, 'even a recommended night cast stays below one percent');
        assert.ok(stats.daylight < stats.preferred / 3, 'Greenland encounter stays distinctly rarer by day');
      }
    }
    assert.deepEqual(game.errors, []);
  } finally {
    game.dispose();
  }
});

test('the five sharks retain different outlines and tail strokes under load', async () => {
  const ctx = createCanvas(448, 224).getContext('2d');
  const outlines = new Set(), strokes = new Set(), fights = new Set();
  const motion = scripts.load('fish-motion');
  for (const { id } of trips) {
    const image = await loadImage(path.join(__dirname, '..', art.assets(id)[0]));
    const edges = [];
    for (let step = 0; step < 16; step++) {
      assert.ok(art.draw(ctx, image, id, 7, 1.5, () => image,
        { swimFrame: step / 2, swimDrive: .85, swimEffort: 1.6 }));
      const shape = silhouette(ctx);
      assert.equal(shape.edge, 0, id + ' keeps its fins inside the frame');
      edges.push(shape.left);
      if (step === 0) {
        const mask = Buffer.alloc(448 * 224);
        for (let i = 0; i < mask.length; i++) mask[i] = Number(shape.bytes[i * 4 + 3] > 100);
        outlines.add(createHash('sha256').update(mask).digest('hex'));
      }
    }
    assert.ok(Math.max(...edges) - Math.min(...edges) > 3, id + ' visible horizontal tail sweep');
    strokes.add(edges.map(x => x - edges[0]).join(','));
    fights.add(JSON.stringify(motion.fightProfile(id)));
  }
  assert.equal(outlines.size, trips.length, 'silhouettes differ even with all colour removed');
  assert.equal(strokes.size, trips.length, 'the painted tails move differently at equal effort');
  assert.equal(fights.size, trips.length, 'each fight has its own stroke timing');
});
