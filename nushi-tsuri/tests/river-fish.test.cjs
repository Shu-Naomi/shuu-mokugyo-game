const {test} = require('node:test');
const assert = require('node:assert/strict');
const {createCanvas} = require('@napi-rs/canvas');
const River = require('./fixtures/current-game-scripts.cjs').load('river-fish');
const Art = require('./fixtures/current-fish-art.cjs');
const {silhouette, range} = require('./projected-fish-silhouette.cjs');

const ctx = createCanvas(448, 224).getContext('2d');
function paint(options) {
  assert.ok(River.draw(ctx, 'iwana', options));
  return silhouette(ctx);
}
function lipAt(heading, fighting) {
  const pose = Art.pose('iwana', 7, heading, fighting);
  return fighting ? Art.fightLip('iwana', pose) : pose.target;
}

test('iwana keeps a visible body and a painted lip through all 97 tank and fight headings', () => {
  for (const fighting of [false, true]) {
    let previous;
    for (let step = 0; step <= 96; step++) {
      const heading = step / 16, lip = lipAt(heading, fighting);
      const frame = paint({heading, lip, drive: .8, phase: 1});
      const x = Math.floor(lip[0] * 448), y = Math.floor(lip[1] * 224);
      assert.equal(frame.bytes[(y * 448 + x) * 4 + 3], 255, 'lip at ' + heading);
      assert.equal(frame.edge, 0, 'clear margin at ' + heading);
      assert.ok(frame.count > 3500, 'visible body at ' + heading);
      const center = (frame.left + frame.right) / 2;
      if (previous !== undefined) assert.ok(Math.abs(center - previous) < 14, 'jump at ' + heading);
      previous = center;
    }
  }
});

test('the last left-facing turn and the CSS-flipped cruise show the same flank', () => {
  const mirror = createCanvas(448, 224).getContext('2d');
  mirror.translate(448, 0);
  mirror.scale(-1, 1);
  for (const fighting of [false, true]) {
    for (const phase of [0, Math.PI / 2, Math.PI, 3 * Math.PI / 2]) {
      const turn = paint({phase, heading: 6, lip: lipAt(6, fighting)});
      paint({phase, reverse: true, lip: lipAt(0, fighting)});
      mirror.clearRect(0, 0, 448, 224);
      mirror.drawImage(ctx.canvas, 0, 0);
      assert.ok(turn.bytes.equals(silhouette(mirror).bytes), 'flank changed at phase ' + phase);
    }
  }
});

test('a stroke keeps the head still, moves the trunk and loops at both slow and escape speeds', () => {
  function excursion(drive) {
    const first = paint({drive, phase: 0}), tails = [first.left];
    const region = (x, width) => Buffer.from(ctx.getImageData(x, 104, width, 36).data);
    const head = region(330, 52), trunk = region(174, 64);
    let moving = 0;
    for (let step = 1; step <= 16; step++) {
      const frame = paint({drive, phase: step * Math.PI / 8});
      assert.ok(head.equals(region(330, 52)), 'snout and eye stay registered');
      if (!trunk.equals(region(174, 64))) moving++;
      tails.push(frame.left);
      if (step === 16) assert.ok(first.bytes.equals(frame.bytes), 'seamless stroke');
    }
    assert.ok(moving > 4, 'the flank moves between the paired fins');
    return range(tails);
  }
  assert.ok(excursion(1) > 2 * excursion(.08), 'greater tail travel in escape');
  assert.ok(River.cadence(1) > River.cadence(.08));
});

test('water and depth change the colours without changing the silhouette', () => {
  const alpha = bytes => bytes.filter((_, i) => i % 4 === 3);
  let previous = paint({water: 'guide'}).bytes;
  for (const [water, depth] of [['tank', 0], ['tank', 1], ['stream', 0], ['deep', 0]]) {
    const current = paint({water, depth}).bytes;
    assert.ok(!previous.equals(current), water + ' light');
    assert.ok(alpha(previous).equals(alpha(current)), water + ' silhouette');
    previous = current;
  }
});

test('an unsupported fish leaves the canvas untouched for the atlas painter', () => {
  const before = paint({portrait: true});
  assert.equal(River.supports('unknown-species'), false);
  assert.equal(River.draw(ctx, 'unknown-species'), false);
  assert.ok(before.bytes.equals(silhouette(ctx).bytes));
});

test('native detail, translucent rays and optional colours survive a stroke without cross-contamination', () => {
  const Motion = require('./fixtures/current-game-scripts.cjs').load('river-motion');
  const o = {...Motion.sample('iwana','cruise',.33), water:'stream'};
  const base = paint(o).bytes;
  let rays = 0, native = 0;
  const colors = new Set();
  for (let i = 0; i < base.length; i += 4) {
    if (base[i+3] === 0) continue;
    if (base[i+3] < 255) rays++;
    const c = base.readUInt32LE(i);
    colors.add(c);
    if (i % 8 === 0 && c !== base.readUInt32LE(i+4)) native++;
  }
  assert.ok(rays > 900 && native > 3000 && colors.size > 1800);
  for (const pigment of ['pale','gold']) {
    const adjusted = paint({...o, pigment}).bytes;
    assert.ok(!base.equals(adjusted));
    for (let i = 3; i < base.length; i += 4) assert.equal(adjusted[i],base[i]);
  }
  assert.ok(base.equals(paint(o).bytes));
  assert.ok(!base.equals(paint({...o, turbidity: .6}).bytes));
});

test('live river poses keep connected fins and a seated hook throughout both sides of a turn', () => {
  const Motion = require('./fixtures/current-game-scripts.cjs').load('river-motion');
  const W = 448, H = 224, queue = new Int32Array(W*H), seen = new Uint8Array(W*H);
  const offsets = [1,-1,W,-W,W-1,W+1,1-W,-1-W];
  for (const mode of ['hold','slow','cruise','burst','glide','turn','hook','shake','tired']) {
    for (const h of [0,1.5,2.875,3,3.125,4.625,6]) {
      const lip = lipAt(h,true), input = Motion.sample('iwana',mode,1.153,h);
      const f = paint({...input,heading:h,lip,jaw:2,water:'deep'});
      const start = (lip[0]*W|0)+W*(lip[1]*H|0);
      assert.equal(f.bytes[start*4+3],255);
      assert.equal(f.edge,0);
      seen.fill(0);
      seen[start] = 1;
      queue[0] = start;
      let size = 1, total = 0;
      for (let i = 3; i < f.bytes.length; i += 4) if (f.bytes[i]) total++;
      for (let i = 0; i < size; i++) {
        for (const offset of offsets) {
          const k = queue[i] + offset;
          if (seen[k] || !f.bytes[k*4+3]) continue;
          seen[k] = 1;
          queue[size++] = k;
        }
      }
      assert.equal(size,total,mode+' at '+h);
    }
  }
});
