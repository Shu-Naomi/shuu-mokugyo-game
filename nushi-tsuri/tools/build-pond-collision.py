"""Compile the editable indexed PNG into the synchronous field-game script.

Draw with the five flat palette colours (no antialiasing). --check reports a
stale runtime without rewriting it. Pillow is only needed when authoring.
"""
import argparse
import base64
from itertools import groupby
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
SOURCE = ROOT / 'assets/pass-pond-collision-252-105.png'
TEMPLATE = ROOT / 'tools/templates/pond-collision.js'
OUTPUT = ROOT / 'pond-collision-252-105.js'
# These indices also select the terrain names in the JS template.
COLOURS = [(60, 39, 72), (81, 218, 122), (66, 136, 204), (232, 183, 76), (245, 143, 69)]


def compiled():
    with Image.open(SOURCE) as mask, Image.open(ROOT / 'assets/pass-pond-v252-51.png') as backdrop:
        if mask.size != backdrop.size:
            raise ValueError(f'Mask {mask.size} does not match background {backdrop.size}')
        if mask.mode != 'P' or 'transparency' in mask.info:
            raise ValueError('Use an opaque indexed PNG')
        width, height = mask.size
        palette = mask.getpalette()
        indices = {}
        for _, index in mask.getcolors():
            colour = tuple(palette[3 * index:3 * index + 3])
            if colour not in COLOURS:
                raise ValueError(f'Unrecognised terrain colour {colour}')
            indices[index] = COLOURS.index(colour)
        pixels = mask.tobytes()
    data = bytearray()
    for y in range(height):
        for index, run in groupby(pixels[y * width:(y + 1) * width]):
            length = sum(1 for _ in run)
            # Unsigned varint: the low three bits carry the terrain class.
            value = (length - 1) * 8 + indices[index]
            while value >= 128:
                data.append((value & 127) | 128)
                value >>= 7
            data.append(value)
    return (TEMPLATE.read_text().replace('/* WIDTH */0', str(width))
            .replace('/* HEIGHT */0', str(height))
            .replace('__PACKED_SPANS__', base64.b64encode(data).decode('ascii')))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    result = compiled()
    if args.check:
        if not OUTPUT.exists() or OUTPUT.read_text() != result:
            raise SystemExit(f'Stale {OUTPUT.name}; rerun {Path(__file__).name}')
    else:
        OUTPUT.write_text(result)
