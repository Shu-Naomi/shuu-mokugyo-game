// Runtime built by tools/build-pond-collision.py from the editable native-size PNG.
// Edit this template for lookup behaviour, or the PNG to change the terrain.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ShuPondCollision = factory();
})(globalThis, function () {
  'use strict';
  const width = /* WIDTH */0, height = /* HEIGHT */0;
  const asset = 'assets/pass-pond-collision-252-105.png';
  const labels = ['obstacle', 'ground', 'water', 'bridge', 'pier'];
  const canStand = [false, true, false, true, true];
  const packed = '__PACKED_SPANS__';
  let rowStart, spans;

  // Sparse scanlines take only two bytes per run. Nothing is decoded until
  // the pond is actually entered, including a save restored directly here.
  function prepare() {
    if (spans) return;
    const bytes = atob(packed);
    const ends = [];
    rowStart = new Uint32Array(height + 1);
    let i = 0;
    for (let y = 0; y < height; y++) {
      rowStart[y] = ends.length;
      let endX = 0;
      while (endX < width) {
        let value = bytes.charCodeAt(i++);
        if (value >= 128) value = (value & 127) + bytes.charCodeAt(i++) * 128;
        endX += (value >> 3) + 1;
        ends.push((endX << 3) | (value & 7));
      }
    }
    rowStart[height] = ends.length;
    spans = Uint16Array.from(ends);
  }
  function sample(x, y) {
    if (!(x >= 0 && x < width && y >= 0 && y < height)) return 0;
    prepare();
    let lo = rowStart[y], hi = rowStart[y + 1] - 1;
    while (lo < hi) {
      const mid = (lo + hi) >>> 1;
      if (x < (spans[mid] >>> 3)) hi = mid;
      else lo = mid + 1;
    }
    return spans[lo] & 7;
  }
  function forEachSpan(visit) {
    prepare();
    for (let y = 0; y < height; y++) {
      let left = 0;
      for (let i = rowStart[y]; i < rowStart[y + 1]; i++) {
        const right = spans[i] >>> 3;
        visit(y, left, right, labels[spans[i] & 7]);
        left = right;
      }
    }
  }
  const toPixelX = x => x * width / 240;
  const toPixelY = y => y * height / 135;
  function kindAtPixel(x, y) { return labels[sample(Math.floor(x), Math.floor(y))]; }
  function kindAt(x, y) { return kindAtPixel(toPixelX(x), toPixelY(y)); }
  function walkable(x, y) {
    return canStand[sample(Math.floor(toPixelX(x)), Math.floor(toPixelY(y)))];
  }

  // Traverse every source pixel touched by the moving foot. At an exact
  // diagonal corner both neighbours must be clear, even for a long sweep.
  function walkableSegment(x0, y0, x1, y1) {
    const sx = toPixelX(x0), sy = toPixelY(y0), ex = toPixelX(x1), ey = toPixelY(y1);
    let x = Math.floor(sx), y = Math.floor(sy);
    const endX = Math.floor(ex), endY = Math.floor(ey);
    if (!canStand[sample(x, y)] || !canStand[sample(endX, endY)]) return false;
    const dx = ex - sx, dy = ey - sy;
    const stepX = Math.sign(dx), stepY = Math.sign(dy);
    const deltaX = dx ? 1 / Math.abs(dx) : Infinity;
    const deltaY = dy ? 1 / Math.abs(dy) : Infinity;
    let tx = dx ? ((stepX > 0 ? x + 1 : x) - sx) / dx : Infinity;
    let ty = dy ? ((stepY > 0 ? y + 1 : y) - sy) / dy : Infinity;
    while (x !== endX || y !== endY) {
      if (x !== endX && y !== endY && Math.abs(tx - ty) <= 1e-12) {
        if (!canStand[sample(x + stepX, y)] || !canStand[sample(x, y + stepY)]) return false;
        x += stepX; y += stepY; tx += deltaX; ty += deltaY;
      } else if (x !== endX && (y === endY || tx < ty)) {
        x += stepX; tx += deltaX;
      } else {
        y += stepY; ty += deltaY;
      }
      if (!canStand[sample(x, y)]) return false;
    }
    return true;
  }
  return {width, height, asset, kindAtPixel, kindAt, walkable, walkableSegment, forEachSpan};
});
