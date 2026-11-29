"""Bake bidirectional pigment correspondences for the underwater fight.

Run with Python 3, NumPy, SciPy, Pillow, and the Node dependencies from
nushi-tsuri/tests. Only the generated JS is needed by the game.
"""
import argparse
import subprocess
import tempfile
import base64
import json
import multiprocessing as mp
from pathlib import Path
from collections import defaultdict

import numpy as np
from PIL import Image
from scipy.ndimage import (
    distance_transform_edt, gaussian_filter, map_coordinates, zoom,
)

WIDTH, HEIGHT, SPACING = 448, 224, 16
GRID_X, GRID_Y = np.meshgrid(np.arange(0, WIDTH+1, SPACING), np.arange(0, HEIGHT+1, SPACING))
G = np.stack((GRID_Y, GRID_X)).astype(np.float32)


def image_features(rgba):
    alpha = rgba[:, :, 3]
    red, green, blue = (rgba[:, :, c] for c in range(3))
    gray = (.26 * red + .58 * green + .16 * blue) * alpha
    return np.stack((gray + .34 * (1 - alpha), alpha)).astype(np.float32)


def pyramid(rgba):
    levels = []
    for scale in (.125, .25, .5):
        small = zoom(rgba, (scale, scale, 1), order=1, prefilter=False)
        channels = image_features(small)
        # Weight the exterior silhouette less than the painted surface.
        channels[1] *= .55
        gradients = [np.gradient(gaussian_filter(c, .6)) for c in channels]
        levels.append((channels, gradients))
    return levels


def sample(channel, coords):
    return map_coordinates(channel, coords, order=1, mode='nearest')


def smoothed_sum(terms):
    return gaussian_filter(sum(terms), 2.1)


def fit(source, target):
    """Estimate the address in source that matches each target pixel."""
    field = None
    for (src, gradients), (dst, _) in zip(source, target):
        height, width = src.shape[1:]
        grid = np.indices((height, width), dtype=np.float32)
        if field is None:
            field = np.zeros_like(grid)
        else:
            old_height, old_width = field.shape[1:]
            scale_y, scale_x = height / old_height, width / old_width
            field = zoom(field, (1, scale_y, scale_x), order=1, prefilter=False)
            field[0] *= scale_y
            field[1] *= scale_x

        # Pyramidal Lucas–Kanade fit to pigment and silhouette. A small
        # diagonal term regularizes uniform regions with no trackable scales.
        for _ in range(9):
            view = grid + field
            residual = [d - sample(c, view) for c, d in zip(src, dst)]
            gy = [sample(g[0], view) for g in gradients]
            gx = [sample(g[1], view) for g in gradients]
            yy = smoothed_sum(v * v for v in gy) + .00036
            xx = smoothed_sum(v * v for v in gx) + .00036
            xy = smoothed_sum(u * v for u, v in zip(gx, gy))
            xr = smoothed_sum(u * r for u, r in zip(gx, residual))
            yr = smoothed_sum(v * r for v, r in zip(gy, residual))
            determinant = xx * yy - xy * xy
            steps = np.stack(((xx * yr - xy * xr) / determinant, (yy * xr - xy * yr) / determinant))
            steps /= np.maximum(1, np.hypot(*steps) / 1.4)
            field = gaussian_filter(field + steps, (0, .76, .76))
    return field


def lattice(flow, opposite, mask, coords, lip):
    # Discount unsupported motion on newly exposed surfaces. Keep only a
    # small margin beyond the contour, needed to interpolate the outer ray.
    yx = np.indices(mask.shape, dtype=np.float32)
    mapped = yx + flow
    error = np.hypot(flow[0] + sample(opposite[0], mapped), flow[1] + sample(opposite[1], mapped))
    confidence = np.clip(1 - (error - 1.8) / 12, .30, 1)
    outside = distance_transform_edt(mask < .32)
    margin = np.clip(1 - outside / 8, 0, 1)
    displacement = np.stack([
        sample(gaussian_filter(v * confidence * margin, 1), coords) * 2
        for v in flow[::-1]
    ], axis=-1)

    # Both original views are registered at their mouth before optical flow.
    radius = np.hypot(GRID_X - lip[0], GRID_Y - lip[1])
    displacement *= np.clip((radius - 7) / 17, 0, 1)[:, :, None]
    return np.clip(np.rint(displacement * 2), -126, 126).astype(np.int8)


# Pupil centers measured on projected views of the widest angle pairs.
# Dark rings, metallic scales and gill marks otherwise give several plausible
# local matches. Coordinates are in the same stage as the lip, after projection.
EYES = {
    'aji': [
        (325, 130, 316, 131), (272, 137, 269, 135), (221, 140, 223, 132),
        (223, 131, 232, 147), (184, 141, 153, 136), (107, 129, 122, 130),
    ],
    'hiramasa': [
        (326, 136, 309, 135), (266, 140, 253, 138), (209, 144, 222, 120),
        (227, 119, 234, 144), (189, 140, 181, 139), (138, 134, 121, 137),
    ],
    'kanpachi': [
        (321, 134, 311, 134), (267, 140, 251, 140), (207, 147, 224, 129),
        (227, 129, 237, 147), (192, 142, 181, 140), (137, 134, 126, 134),
    ],
    'akakamasu': [
        (313, 134, 299, 133), (258, 135, 251, 136), (210, 139, 230, 129),
        (222, 127, 239, 141), (195, 135, 190, 133), (150, 132, 134, 134),
    ],
    'masaba': [
        (324, 129, 309, 127), (268, 131, 277, 126), (228, 132, 219, 138),
        (229, 137, 204, 139), (152, 132, 171, 133), (130, 127, 123, 129),
    ],
}


def pin_landmarks(field, lip, pupil=None, partner=None):
    # Constrain the actual bilinear lattice, including when the eye and lip
    # fall within the same grid interval.
    points = [lip] if pupil is None else [lip, pupil]
    wanted = [[0, 0]] if pupil is None else [[0, 0], np.asarray(partner) - pupil]
    coords = np.array(points, dtype=np.float32).T[::-1] / SPACING
    base = field.astype(np.float32) / 2
    existing = np.stack([sample(base[:, :, axis], coords) for axis in range(2)], axis=1)
    weights = []
    for i, (x, y) in enumerate(points):
        radius = 12 if i == 0 else 16
        weights.append(np.exp(-((GRID_X - x) ** 2 + (GRID_Y - y) ** 2) / (2 * radius ** 2)))
    coefficients = np.stack([sample(w, coords) for w in weights], axis=1)
    strengths = np.linalg.lstsq(coefficients, np.asarray(wanted) - existing, rcond=.04)[0]
    corrected = base + np.einsum('khw,kd->hwd', weights, strengths)
    return np.clip(np.rint(corrected * 2), -126, 126).astype(np.int8)


def measure_pair(item):
    name, index, first_path, second_path, lip = item
    first = np.asarray(Image.open(first_path).convert('RGBA'), np.float32) / 255
    second = np.asarray(Image.open(second_path).convert('RGBA'), np.float32) / 255
    ys, xs = np.nonzero((first[:, :, 3] > .08) | (second[:, :, 3] > .08))
    if not len(ys):
        raise ValueError(f'Empty projected pair: {name} {index}')

    # Crop in multiples of eight so every pyramid level shares a pixel grid.
    x0 = max(0, 8 * ((xs.min() - 16) // 8))
    y0 = max(0, 8 * ((ys.min() - 16) // 8))
    x1 = min(WIDTH, 8 * ((xs.max() + 24) // 8))
    y1 = min(HEIGHT, 8 * ((ys.max() + 24) // 8))
    a = pyramid(first[y0:y1, x0:x1])
    b = pyramid(second[y0:y1, x0:x1])
    forward = fit(b, a)
    reverse = fit(a, b)
    offset = np.array([y0, x0], dtype=np.float32)[:, None, None]
    coords = (G - offset) / 2
    texels_a, texels_b = a[-1][0], b[-1][0]
    left = lattice(forward, reverse, texels_a[1] / .55, coords, lip)
    right = lattice(reverse, forward, texels_b[1] / .55, coords, lip)
    eyes = EYES.get(name)
    eye_a, eye_b = (eyes[index][:2], eyes[index][2:]) if eyes else (None, None)
    left = pin_landmarks(left, lip, eye_a, eye_b)
    right = pin_landmarks(right, lip, eye_b, eye_a)
    payload = np.concatenate((left, right), axis=-1)
    payload[(GRID_X < x0) | (GRID_X > x1) | (GRID_Y < y0) | (GRID_Y > y1)] = 0

    # Check the published lattice, not its unquantized parent solution.
    grid = np.indices(texels_a[0].shape, dtype=np.float32)
    lookup = (grid * 2 + offset) / SPACING
    field = np.stack([sample(payload[:, :, axis].astype(np.float32), lookup) * .25 for axis in (1, 0)])
    body = (texels_a[1] > .44) & (texels_b[1] > .44)
    before = np.abs(texels_b[0] - texels_a[0])[body].mean()
    after = np.abs(sample(texels_b[0], grid + field) - texels_a[0])[body].mean()
    return name, index, payload.tobytes(), float(before), float(after)


def pack_flow(raw):
    """A mask byte marks nonzero four-channel vectors in each group of eight."""
    nodes = len(raw) // 4
    packed = bytearray(nodes.to_bytes(2, 'little'))
    for start in range(0, nodes, 8):
        values = [raw[4 * i:4 * i + 4] for i in range(start, min(nodes, start + 8))]
        mask = sum((1 << i) for i, value in enumerate(values) if any(value))
        packed.append(mask)
        for i, value in enumerate(values):
            if mask & (1 << i):
                packed.extend(value)
    return packed


def build(manifest, out, workers):
    rows = json.loads(Path(manifest).read_text())
    names = sorted(rows, key=lambda name: (name != 'aji', name))
    items = []
    for name in names:
        for step, pose in enumerate(rows[name]):
            items.append((name, step, pose['a'], pose['b'], pose['lip']))
    by_name = defaultdict(dict)
    qualities = []
    with mp.Pool(workers) as pool:
        for name, step, data, before, after in pool.imap_unordered(measure_pair, items, chunksize=2):
            by_name[name][step] = data
            qualities.append((name, step, before, after))
    encoded = {}
    for name in names:
        raw = b''.join(by_name[name][i] for i in range(len(rows[name])))
        encoded[name] = base64.b64encode(pack_flow(raw)).decode('ascii')
    text = """/* Registered mid-view pigment displacements, half a stage pixel per signed byte.
   Each 29 x 15 lattice sample stores A-to-B dx/dy, then B-to-A dx/dy. */
(function(root,factory){
  const api=factory();
  if(typeof module==='object' && module.exports)module.exports=api;
  else root.ShuFishCorrespondence=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  return {width:29,height:15,spacing:16,packing:'mask8',fields:{
"""
    text += ',\n'.join(f'    {json.dumps(name)}:{json.dumps(payload)}' for name, payload in encoded.items())
    text += '\n  }};\n});\n'
    Path(out).write_text(text)
    return qualities

if __name__ == '__main__':
    script_dir = Path(__file__).resolve().parent
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--workers', type=int, default=4)
    cli.add_argument('--output', type=Path, default=script_dir.parent / 'fish-correspondence-252-103.js')
    cli.add_argument('--manifest', type=Path, help='Reuse previously rendered midpoint pairs')
    cli.add_argument('--stats', type=Path, help='Write per-pair registration errors as JSON')
    args = cli.parse_args()
    with tempfile.TemporaryDirectory() as tmp_dir:
        manifest = args.manifest
        if manifest is None:
            subprocess.run(['node', str(script_dir/'render-fish-correspondence.cjs'), tmp_dir], check=True)
            manifest = Path(tmp_dir) / 'pairs.json'
        stats = build(manifest, args.output, args.workers)
    if args.stats:
        args.stats.write_text(json.dumps(stats))
