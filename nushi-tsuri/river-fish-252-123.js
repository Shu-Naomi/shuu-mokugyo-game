/* A pixel painter for fish that have a body plan instead of an angle atlas.
   Coordinates in each plan start at the upper lip and run towards the tail.
   All fins and markings are attached to this same longitudinal coordinate. */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.ShuRiverFish = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const width = 224, height = 112, tau = 2 * Math.PI;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ramp = t => t * t * (3 - 2 * t);
  const waterTypes = {
    guide:  { tint: [0, 0, 0], scatter: 0, light: 1 },
    tank:   { tint: [31, 109, 99], scatter: .085, light: .99 },
    stream: { tint: [48, 135, 148], scatter: .11, light: .96 },
    deep:   { tint: [31, 85, 110], scatter: .22, light: .86 },
  };

  const plans = {
    iwana: {
      makeSkin: charSkin,
      // Station, dorsal and ventral edges, half breadth. A deep cheek gives
      // way to a long shoulder, a narrow wrist and a shallowly indented tail.
      sections: [
        [0,-1,2,1], [2,-4,4,3], [6,-7,6,6], [11,-10,8,8],
        [18,-13,10,10], [27,-15,12,12], [37,-17,13,13],
        [55,-19,14,14], [69,-19,13,13], [86,-17,11,12],
        [105,-14,8,9], [119,-11,5,6], [130,-10,3,5], [137,-10,3,5],
      ],
      palette: [
        '000000','11252a','182f32','233d3f','344e4a','4a6456','687b62','899573',
        'acb58c','c7c9a4','e1daba','ffefd2','fff9e3','68938d','90bab0','c6e1c4',
        '473b2c','735032','9c5d30','c2763e','df9652','f8b85c','ffe397','833e2c',
        'e8682b','ff923d','ffd689','081719','477471','b1ac76','566b50','d9da9e',
        'bc8061','e6b385','9c9e7c','779685','52736b','f4dbab','66888b','a9c2ac',
        '1e373b','2c4643','425846','596d52','72836a','809882','96a991','afbc98',
        'b3b694','cbb793','ead0a0','f4e3be','f9f2da','f1edcf','dedfc2','c6d0b4',
        '9cb09b','759484','507772','305052','b3baa1','ede8c9','f5bc6e','a36943',
        '412d22','805342','e4ada0','f0ca97','ce894e','84674e','363036','f7f7de',
      ],
      // Root and free edge of each membrane, traced from its leading ray.
      fins: [
        {kind:'tail', root:[[130,-9,0],[130,3,0]], edge:[[137,-12,0],[151,-20,0],[159,-21,0],[161,-19,0],[158,-10,0],[157,-3,0],[159,5,0],[161,13,0],[159,15,0],[153,14,0],[144,10,0],[136,5,0]]},
        {kind:'dorsal', root:[[60,-17,0],[83,-15,0]], edge:[[63,-23,0],[68,-30,0],[71,-32,0],[77,-30,0],[84,-26,0],[88,-20,0],[88,-17,0]]},
        {kind:'adipose', root:[[111,-12,0],[120,-10,0]], edge:[[112,-15,0],[115,-18,0],[119,-18,0],[122,-16,0],[121,-13,0]]},
        {kind:'anal', root:[[99,7,0],[114,5,0]], edge:[[104,14,0],[111,18,0],[117,16,0],[120,12,0],[121,9,0],[117,6,0]]},
        {kind:'pelvic', paired:true, root:[[74,10,5],[82,10,5]], edge:[[79,18,10],[87,23,15],[91,23,16],[94,19,16],[94,16,14],[89,13,10],[85,11,8]]},
        {kind:'pectoral', paired:true, root:[[31,5,11],[36,3,12]], edge:[[35,11,17],[44,16,24],[51,18,30],[55,17,31],[55,14,30],[52,10,26],[46,7,19],[40,5,14]]},
      ],
      eye: [13,-5,8.3],
      gill: [[24,-10],[28,-8],[30,-5],[30,0],[28,4],[25,7],[21,8]],
      stroke: {shoulder: 23, length: 161, lag: 5.25, amplitude: .93, bias: .17},
      // Pale irregular spots on the back, warm pinpoints below the lateral line.
      spots: [
        [23,-11,1],[29,-12,1],[33,-7,2],[37,-14,1],[41,-10,2],[47,-15,2],[48,-5,1],
        [52,-10,1],[57,-14,2],[60,-6,2],[63,-11,1],[67,-16,1],[69,-8,2],[75,-13,2],
        [77,-4,1],[81,-9,1],[86,-14,1],[88,-6,2],[92,-10,2],[98,-5,1],[100,-10,1],
        [106,-7,2],[110,-10,1],[115,-5,1],[121,-8,1],[125,-4,1],[131,-7,1],
        [36,0,1],[43,-3,1],[53,-2,2],[64,-1,1],[72,-3,1],[81,-1,1],
        [93,-2,1],[103,-2,1],[110,0,1],[120,-1,1],[129,-1,1],
      ],
      flecks: [[34,2],[46,1],[56,4],[62,1],[70,3],[78,1],[85,3],[94,1],[101,2],[113,-2],[123,-3]],
    },
  };

  // Small palette tables keep the dark rim, eye and fin rays distinct even
  // in murky water. Quantize distance, never the continuous swim clock.
  function palette(plan, water, depth) {
    const key = water + '/' + Math.round(depth * 8);
    if (plan.palettes.has(key)) return plan.palettes.get(key);
    const values = new Uint32Array(plan.palette.length * 3);
    const scene = waterTypes[water];
    const distance = water === 'guide' ? 0 : Math.round(depth * 8) / 8;
    for (let band = 0; band < 3; band++) {
      for (let i = 1; i < plan.palette.length; i++) {
        const rgb = parseInt(plan.palette[i], 16);
        const veil = (scene.scatter + distance * .12) * (i === 1 || i === 27 ? .55 : 1);
        const light = scene.light + (band - 1) * .065 - distance * .035;
        const channel = (v, k) => Math.round(clamp(mix(v * light, scene.tint[k], veil), 0, 255));
        values[band * plan.palette.length + i] = channel(rgb >> 16, 0) |
          (channel((rgb >> 8) & 255, 1) << 8) | (channel(rgb & 255, 2) << 16) | 0xff000000;
      }
    }
    plan.palettes.set(key, values);
    return values;
  }

  function sectionAt(sections, s) {
    const i = Math.max(1, sections.findIndex(row => row[0] >= s));
    const a = sections[i-1], b = sections[i];
    const t = (s - a[0]) / (b[0] - a[0]);
    return {top: mix(a[1], b[1], t), bottom: mix(a[2], b[2], t), radius: mix(a[3], b[3], t)};
  }

  // The texture lives on the fish. Noise is an integer function of scale
  // coordinates, so a new animation frame cannot create a new set of spots.
  function charSkin(plan, side) {
    const pixels = new Uint8Array(64 * plan.sections.at(-1)[0] + 64);
    const put = (x, y, color) => { pixels[x * 64 + y + 32] = color; };
    const patches = [40, 41, 42, 43, 42, 41, 4, 4, 4, 42, 5, 5, 43, 36, 36, 35,
      45, 46, 47, 8, 48, 49, 50, 51, 11, 52, 53, 54, 55, 56, 57, 58];
    for (let x = 0; x < plan.stations.length; x++) {
      const {top, bottom} = plan.stations[x];
      for (let y = Math.floor(top); y <= Math.ceil(bottom); y++) {
        const hash = Math.imul(x + 29, 0x51d7348d) ^ Math.imul(y + 35, 0x2ef92377);
        const speck = (hash ^ (hash >>> 15)) & 31;
        const stripe = Math.sin(x * .24 + y * .21) + Math.sin(x * .47 - y * .09);
        const v = (y - top) / (bottom - top);
        const tone = v * patches.length + stripe * .36 + (speck < 6 ? .75 : 0);
        let color = patches[clamp(Math.floor(tone), 0, patches.length - 1)];
        if (v < .035) color = 2;
        else if (v < .095 && x > 26 && speck < 19) color = 13;
        else if (v > .965) color = v > .99 ? 59 : 58;
        else if (v > .46 && v < .59 && x > 28 && speck < 6) color = 13;
        else if (v > .22 && v < .69 && x > 31 && speck === 9) color = 45;
        if (x > 30 && v > .17 && v < .54) {
          const saddle = Math.cos(x * .36 - y * .07) + .55 * Math.sin(x * .79 + y * .38);
          if (saddle > .86 && v < .43) color = v < .31 ? 3 : 4;
          if (saddle < -.8 && v > .38 && speck < 19) color = 13;
          if (speck === 3 && y % 2 === 0) color = 7;
        }
        if (x > 38 && x < 120 && v > .55 && v < .74 && (x + (y & 1)) % 3 === 0 && speck < 12) color = 9;
        if (x > 29 && x < 123 && v > .32 && v < .69 && speck < 4) {
          // Broken glints along the muscle leave the contour and spots clear.
          color = v < .47 ? 44 : v < .58 ? 47 : 54;
        }
        if (x < 31) {
          // The operculum shares the cheek's arc, with a cool metallic edge
          // around a small warm patch, and a dark cap over the snout.
          const arc = Math.hypot((x - 19) / 11, (y + 1) / 9);
          if (v < .45) color = v < .13 ? 42 : v < .26 ? 43 : 41;
          if (x < 17 && y >= -4 && y < 3) color = y < -2 ? 5 : y < -1 ? 44 : y < 0 ? 48 : 51;
          if (arc < 1.06) {
            const lit = Math.sqrt(Math.max(0,1 - arc * arc)) - (y+2)*.064;
            color = y < -5 ? (arc > .84 ? 42 : 43)
              : y < -2 ? (lit > 1 ? 46 : 36)
              : y < 1 ? (lit > .8 ? 60 : 44)
              : y < 5 ? (lit > .52 ? 51 : lit > .28 ? 50 : 49)
              : (arc < .88 ? 61 : 55);
            if (arc > .79 && arc < 1.04 && x > 17 && y > -6) color = arc > .92 ? 36 : y < 2 ? 14 : 15;
            if (x > 24 && y >= -1 && y < 4 && speck < 10) color = 67;
            if (y === -3 && x > 20 && x < 26) color = 47;
            if (y === -2 && x > 19 && x < 23) color = 39;
            if (y === -1 && x >= 22 && x < 25) color = 61;
          }
          if (x > 17 && x < 27 && y < -6 && speck < 8) color = 44;
          if (x >= 5 && x <= 7 && y === -3) color = 40;
          if (x >= 5 && x <= 7 && y === -4) color = 46;
          const socket = Math.hypot(x-plan.eye[0],y-plan.eye[1]);
          if (socket < 4.8) color = y < -7 ? 47 : y > -4 ? 49 : 42;
          if (socket < 4) color = 64;
          if (x > 6 && x < 21 && y >= 5 && v < .92) color = v < .86 ? 52 : 54;
        }
        if (x > 30 && x < 128 && y === Math.round(-1 - x * .014) && speck > 10) color = 7;
        if (v > .72 && v < .82 && x > 28 && x < 99 && speck < 14) color = 26;
        if (v > .85 && v < .93 && x > 22 && y < bottom - 1 && speck < 7) color = 39;
        if (x > 91 && v > .47 && v < .64 && speck < 21) color = 35;
        put(x, y, color);
      }
    }
    for (const [u,v,size] of plan.spots) {
      const x = u + (side < 0 ? (v % 3) : 0);
      const y = v + (side < 0 ? (u % 3) - 1 : 0);
      put(x, y, 12); put(x+1, y, 15); put(x, y+1, 31); put(x+1, y+1, 9);
      if (size === 2) {
        put(x+1, y+1, 11); put(x-1, y, 9); put(x, y-1, 15);
        put(x+1, y-1, 9); put(x, y+2, 8);
      }
    }
    for (const [u,y] of plan.flecks) {
      const x = u + (side < 0 ? 2 : 0);
      put(x, y, 24); put(x+1, y, 25); put(x, y+1, 25); put(x+1, y+1, 26);
      if (x % 3 === 1) { put(x-1,y,32); put(x,y-1,33); }
    }
    return pixels;
  }

  for (const plan of Object.values(plans)) {
    plan.palettes = new Map();
    plan.stations = Array.from({length: plan.sections.at(-1)[0] + 1}, (_, i) => sectionAt(plan.sections, i));
    plan.textures = [plan.makeSkin(plan, 1), plan.makeSkin(plan, -1)];
  }

  function cadence(drive) { return .22 + 1.55 * clamp(drive, 0, 1); }
  function supports(id) { return Object.hasOwn(plans, id); }

  const spineSize = 1 + Math.max(...Object.values(plans).map(plan => plan.stroke.length));
  const buffers = new WeakMap();
  function surface(ctx) {
    let frame = buffers.get(ctx);
    if (!frame) {
      const image = ctx.createImageData(width * 2, height * 2);
      frame = {image, output: new Uint32Array(image.data.buffer, image.data.byteOffset, width * height * 4),
        colors: new Uint8Array(width * height), depth: new Float32Array(width * height),
        spine: Array.from({length: spineSize}, () => ({}))};
      buffers.set(ctx, frame);
    }
    frame.colors.fill(0);
    frame.depth.fill(-Infinity);
    return frame;
  }

  // Integrate the tangent of a lateral travelling wave, keeping arc length
  // constant. Yaw projects the far flank and the near flank independently.
  function buildSpine(frame, plan, options) {
    const {heading, phase, drive, portrait, lip, brace} = options;
    const yaw = heading * Math.PI / 6;
    const front = Math.sin(yaw), facing = Math.cos(yaw);
    const {shoulder, length, lag, amplitude, bias} = plan.stroke;
    let x = portrait ? 210 : lip[0] * width;
    let y = portrait ? 60 : lip[1] * height;
    const scale = portrait ? 1.215 : 1;
    let depth = 0;
    for (let s = 0; s <= length; s++) {
      const u = Math.max(0, (s - shoulder) / (length - shoulder));
      const beat = Math.sin(phase - lag * u);
      const envelope = portrait ? 0 : u ** 1.35;
      const stroke = envelope * amplitude * (.11 + drive) * beat;
      const flex = stroke + envelope * (bias + .28 * brace);
      const angle = yaw + flex;
      const point = frame.spine[s];
      point.x = x; point.y = y; point.depth = depth;
      point.sin = Math.sin(angle); point.cos = Math.cos(angle);
      point.scale = scale * (1 + front * front * (.55 - .58 * s / length));
      point.lift = front * .25;
      x -= point.cos * scale;
      // A slight view from above reveals the lateral stroke even in profile.
      // Project the same travelling bend, never an independent vertical wave.
      y -= front * .243 + (1 - front) * .10 * Math.sin(stroke);
      depth -= point.sin;
    }
    frame.front = front;
    frame.facing = facing;
  }

  function project(frame, s, v, lateral) {
    const p = frame.spine[s];
    return {x:p.x - p.sin * lateral * p.scale,
      y:p.y + (v + p.lift * p.cos * lateral) * p.scale,
      z:p.depth + lateral * p.cos - p.lift * v, u:s, v};
  }

  // Pixel-centre sampling and a shared depth buffer keep folds and fins
  // opaque at all angles. The same surface coordinates carry the markings.
  function triangle(frame, a, b, c, texture, solid) {
    const ax = b.x - a.x, ay = b.y - a.y, bx = c.x - a.x, by = c.y - a.y;
    const det = ax * by - bx * ay;
    if (Math.abs(det) < .0001) return;
    const x0 = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)));
    const x1 = Math.min(width - 1, Math.ceil(Math.max(a.x, b.x, c.x)));
    const y0 = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)));
    const y1 = Math.min(height - 1, Math.ceil(Math.max(a.y, b.y, c.y)));
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const dx = x + .5 - a.x, dy = y + .5 - a.y;
        const p = (dx * by - dy * bx) / det, q = (dy * ax - dx * ay) / det;
        if (p < -.000001 || q < -.000001 || p + q > 1.000001) continue;
        const z = a.z + p * (b.z - a.z) + q * (c.z - a.z);
        const index = y * width + x;
        if (z < frame.depth[index]) continue;
        let tone = solid;
        if (texture) {
          const u = Math.floor(a.u + p * (b.u - a.u) + q * (c.u - a.u));
          const v = Math.floor(a.v + p * (b.v - a.v) + q * (c.v - a.v));
          tone = texture[u * 64 + v + 32] || 5;
        }
        frame.depth[index] = z;
        frame.colors[index] = tone;
      }
    }
  }

  function pixelLine(frame, a, b, color, lift = .6) {
    const length = Math.max(1, Math.ceil(Math.max(Math.abs(a.x-b.x), Math.abs(a.y-b.y))));
    for (let i = 0; i <= length; i++) {
      const t = i / length;
      const x = Math.floor(mix(a.x, b.x, t)), y = Math.floor(mix(a.y, b.y, t));
      if (x < 0 || y < 0 || x >= width || y >= height) continue;
      const k = y * width + x;
      if (mix(a.z, b.z, t) + lift >= frame.depth[k]) frame.colors[k] = color;
    }
  }

  function paintBody(frame, plan) {
    const count = 14;
    for (const side of [1,-1]) {
      const texture = plan.textures[side === 1 ? 0 : 1];
      const previous = [];
      for (let s = 0; s <= plan.stations.length - 1;) {
        const {top, bottom, radius} = plan.stations[s];
        let prior, diagonal;
        for (let k = 0; k <= count; k++) {
          const angle = Math.PI * (k / count - .5);
          const v = mix(top, bottom, (1 + Math.sin(angle)) * .5);
          const point = project(frame, s, v, side * radius * Math.cos(angle));
          const back = previous[k];
          if (k && s) {
            triangle(frame, diagonal, prior, point, texture);
            triangle(frame, diagonal, point, back, texture);
          }
          previous[k] = point;
          prior = point; diagonal = back;
        }
        if (s === plan.stations.length - 1) break;
        s = Math.min(s + (s < 34 ? 2 : 4), plan.stations.length - 1);
      }
    }
  }

  function paintFin(frame, fin, side, phase, drive) {
    const paired = fin.paired;
    // Both membranes catch the light as the nose faces the viewer.
    const exposure = paired ? frame.facing * side : 1;
    const near = exposure >= -.21;
    const flutter = Math.sin(phase + (side < 0 ? .55 : 0) - (fin.kind === 'pectoral' ? .6 : 2.4)) * (.6 + drive * .35);
    function attach([s, v, z], reach) {
      if (paired) {
        const fold = reach * flutter;
        s += Math.round(fold * 1.8);
        v += fold * 2.7;
        z += fold * 3;
      }
      return project(frame, s, v, z * side);
    }
    const from = attach(fin.root[0], 0), to = attach(fin.root[1], 0);
    let lastRoot, lastTip;
    const warm = paired || fin.kind === 'anal';
    const edge = fin.edge;
    for (let j = 0; j < edge.length; j++) {
      const t = j / (edge.length - 1);
      const base = {x:mix(from.x,to.x,t),y:mix(from.y,to.y,t),z:mix(from.z,to.z,t)};
      const tip = attach(edge[j], 1);
      if (j) {
        let tone = t < .35 ? 6 : 5;
        if (warm) tone = t < .4 ? 20 : t < .68 ? 19 : 18;
        if (exposure < -.45) tone = 17;
        else if (!near) tone--;
        if (fin.kind === 'tail') tone = t < .23 || t > .75 ? 43 : t < .5 ? 36 : 5;
        triangle(frame, lastRoot, base, tip, null, tone);
        triangle(frame, lastRoot, tip, lastTip, null, tone);
        pixelLine(frame, lastTip, tip, warm && j <= 2 ? 12 : 3);
        pixelLine(frame, base, tip, near ? (warm ? 20 : 7) : 19);
        const mid = {x:(lastTip.x+tip.x)*.5,y:(lastTip.y+tip.y)*.5,z:(lastTip.z+tip.z)*.5};
        if (fin.kind !== 'adipose') {
          pixelLine(frame, lastRoot, mid, warm ? 17 : 4);
          // Ray tips catch the light. The muscle at the root remains darker.
          const glint = {x:mix(base.x,tip.x,.37),y:mix(base.y,tip.y,.37),z:mix(base.z,tip.z,.37)};
          pixelLine(frame, glint, tip, warm ? (near ? 62 : 68) : 44);
        }
        if (warm && j <= 2) pixelLine(frame, lastTip, tip, 12);
        if (!warm && j % 2 === 0) {
          const bead = {x:mix(base.x,tip.x,.64), y:mix(base.y,tip.y,.64), z:mix(base.z,tip.z,.64)};
          pixelLine(frame, bead, bead, 9);
        }
      }
      lastRoot = base; lastTip = tip;
    }
    if (warm && near) pixelLine(frame, from, attach(edge[0], 1), 12);
  }

  function face(frame, plan, jaw) {
    const front = frame.front, side = frame.facing >= 0 ? 1 : -1;
    function cheek(s, v, sign) {
      const {top,bottom,radius} = plan.stations[s];
      const ratio = (2*v-top-bottom)/(bottom-top);
      return project(frame, s, v, sign * radius * Math.sqrt(Math.max(0,1-ratio*ratio)));
    }
    for (const sign of [1,-1]) {
      const visible = sign * frame.facing;
      if (visible > -.3) {
        for (let i = 1; i < plan.gill.length; i++) {
          const [x0,y0] = plan.gill[i-1], [x1,y1] = plan.gill[i];
          pixelLine(frame,cheek(x0,y0,sign),cheek(x1,y1,sign),3,1.3);
          pixelLine(frame,cheek(x0-1,y0,sign),cheek(x1-1,y1,sign),15,1.3);
        }
      }
      if (visible < -.5) continue;
      const [s,v,z] = plan.eye;
      const eye = project(frame,s,v,z*sign);
      const radius = frame.spine[s].scale * (3.3 - .45 * front) * clamp(1 + visible * 1.5, 0, 1);
      const cx = Math.floor(eye.x), cy = Math.floor(eye.y);
      for (let y = -5; y <= 5; y++) for (let x = -5; x <= 5; x++) {
        const d = Math.hypot(x,y) / radius;
        if (d > 1.15) continue;
        const i = (cy+y)*width+cx+x;
        frame.colors[i] = d > .95 ? 64 : d > .68 ? (y < 0 ? 63 : y === 0 ? 68 : 21) : 27;
        if (x === 1 && y === (radius >= 4 ? -2 : -1)) frame.colors[i] = 12;
        if (x === 0 && y === -1 && radius > 3.5) frame.colors[i] = 38;
      }
    }
    const lip = project(frame,0,0,0);
    const hinge = cheek(17,2.3,side);
    if (front < .94) {
      const upper = project(frame,6,.65,5*side);
      const open = jaw * 2.45;
      const lower = project(frame,1,2 + open,0);
      const chin = project(frame,5,4.7 + open*.68,3*side);
      const throat = cheek(15,5.5,side);
      // The opening is behind the jaw and the lip remains on the line.
      for (const p of [lip,upper,hinge,lower,chin,throat]) p.z += 26;
      triangle(frame,lip,upper,lower,null,jaw ? 27 : 65);
      triangle(frame,upper,hinge,lower,null, jaw ? 23 : 65);
      triangle(frame,lower,hinge,chin,null,37);
      triangle(frame,chin,hinge,throat,null,11);
      pixelLine(frame,lip,upper,27,50);
      pixelLine(frame,upper,hinge,27,50);
      pixelLine(frame,lower,hinge,66,50);
      pixelLine(frame,lower,chin,9,50);
      pixelLine(frame,chin,throat,35,50);
      const end = cheek(18,0,side);
      pixelLine(frame,hinge,end,16,50);
    }
    if (front > .38) {
      const a = project(frame,5,2,-6), b = project(frame,5,2,6);
      if (jaw && front >= .94) {
        const lower = project(frame,1,1 + jaw * 1.8,0);
        for (const p of [lip, a, b, lower]) p.z += 26;
        triangle(frame,lip,a,lower,null,23);
        triangle(frame,lip,b,lower,null,23);
        pixelLine(frame,a,lower,37,40); pixelLine(frame,lower,b,37,40);
      }
      pixelLine(frame,a,lip,27,40); pixelLine(frame,lip,b,27,40);
    }
    const px = Math.floor(lip.x), py = Math.floor(lip.y);
    frame.colors[py*width+px] = 10;
  }

  function finish(frame, ctx, plan, water, distance, reverse) {
    const paletteTable = palette(plan, water, distance);
    const colors = frame.colors, stride = plan.palette.length;
    for (let y = 0; y < height; y++) {
      let dst = y*width*4 + (reverse ? (width-1)*2 : 0);
      for (let x = 0; x < width; x++) {
        const i = y*width+x;
        let value = colors[i];
        if (!value && (colors[i-1] || colors[i+1] || colors[i-width] || colors[i+width])) value = 1;
        let tone = 1;
        if (value && water !== 'guide') {
          if (y < 55 && value > 3 && value !== 27) tone = 2;
          if (frame.depth[i] < -58) tone = 0;
        }
        const pixel = value ? paletteTable[value + tone*stride] : 0;
        frame.output[dst] = frame.output[dst+1] = pixel;
        frame.output[dst+width*2] = frame.output[dst+width*2+1] = pixel;
        dst += reverse ? -2 : 2;
      }
    }
    ctx.putImageData(frame.image,0,0);
  }

  function draw(ctx, id, options = {}) {
    if (!supports(id)) return false;
    const plan = plans[id], frame = surface(ctx);
    const portrait = !!options.portrait;
    const phase = portrait ? 0 : ((options.phase || 0) % tau + tau) % tau;
    // On a leftward cruise, draw the same flank as the last turn frame,
    // then compensate for the existing CSS flip. Keep external hook coordinates.
    const reverse = !portrait && !!options.reverse;
    const heading = portrait ? 0 : reverse ? 6 : clamp(options.heading || 0, 0, 6);
    const drive = portrait ? 0 : clamp(options.drive ?? .52, 0, 1);
    const water = Object.hasOwn(waterTypes, options.water) ? options.water : 'guide';
    const lip = reverse && options.lip ? [1-options.lip[0],options.lip[1]] : options.lip || [.5 + .33 * Math.cos(heading * Math.PI / 6), .56 + .04 * Math.sin(heading * Math.PI / 6)];
    buildSpine(frame, plan, {heading, phase, drive, portrait, lip, brace:clamp(options.brace || 0,-1,1)});
    paintBody(frame, plan);
    for (const fin of plan.fins) {
      paintFin(frame, fin, 1, phase, drive);
      if (fin.paired) paintFin(frame, fin, -1, phase, drive);
    }
    face(frame, plan, portrait ? 0 : clamp(options.jaw || 0, 0, 2));
    finish(frame, ctx, plan, water, clamp(options.depth || 0,0,1), reverse);
    return true;
  }
  return Object.freeze({supports, draw, cadence});
});
