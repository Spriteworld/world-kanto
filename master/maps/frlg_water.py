#!/usr/bin/env python3
"""
Animate the water that was drawn from FireRed's metatiles: the sea round the
Sevii Islands, the dark deep water, the shores, and the water in the caves.

FireRed animates water by swapping 8x8 tiles in the General tileset
(src/tileset_anims.c): 416-463 (water, currents, land edges) every 16 game
frames and 464-481 (sand edges) every 8, each through 8 pictures. Here every
metatile that uses them is rendered at each step; a master tile whose picture is
such a metatile's first step gets the rest as frames in frlg_extra and a Tiled
`animation`. A tile of another tileset (the rocks in the deep water) can't be
given frames there, so its cells are repainted with a copy in frlg_extra.

The sea of the mainland (gen3_outside 4128) is the same animation, but goes
through the pictures backwards at 360 ms each. The rest follows it, so the edges
between them join. Waterfalls don't: backwards they would run up. They go through the pictures as FireRed does.
FireRed ends them in a row of plain white foam; ours fall straight into the water, and the game adds the splashes
(src/objects/WaterfallFx.js).

    python3 worlds/kanto/master/maps/frlg_water.py [--dry-run] && python3 worlds/_mapbuild/update_maps.py kanto

Safe to run again: it only adds what is missing.
"""

import argparse
import collections
import json
import os
import pathlib
import sys

from PIL import Image

# The path as given, links and all: build_kanto_frlg finds _mapbuild next to the world's folder.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import build_kanto_frlg as B  # noqa: E402
import frlg_decomp  # noqa: E402
from build_kanto_frlg import tiled_json  # noqa: E402

MASTERS = ('kanto', 'kanto_dungeons')
WATER = ('water_current_landwatersedge', 416, 48)
SAND = ('sandwatersedge', 464, 18)
STEP = 180                       # ms: a sand step, half a water step
SEA = [6, 5, 4, 3, 2, 1, 0, 7]   # the order gen3_outside 4128 plays FireRed's frames in
#: (water picture, sand picture) at each step. Both are 0, the picture in the masters, at step 12.
STEPS = [(SEA[s // 2], (s + 4) % 8) for s in range(16)]
FIRST = STEPS.index((0, 0))
FALL = range(450, 462)           # the 8x8 tiles only waterfalls use
FALL_STEP = 267                  # ms: 16 game frames
FOAM, FALLING = 1066, 1065       # a waterfall's white last row in frlg_extra, and the falling water above it
NEAR = 64                        # pixels of 256 a rock may differ from FireRed's


def frame_tiles(decomp, name, count):
    """[picture][tile] → 8x8 palette indices."""
    out = []
    for n in range(8):
        im = Image.open(decomp.root / f'data/tilesets/primary/general/anim/{name}/{n}.png')
        px, cols = im.load(), im.width // 8
        out.append([[[px[(t % cols) * 8 + x, (t // cols) * 8 + y] & 15 for x in range(8)]
                     for y in range(8)] for t in range(count)])
    return out


def animated_pictures(decomp):
    """({picture in the masters: (its picture at each of STEPS)}, the waterfalls among them)"""
    parts = [(first, frame_tiles(decomp, name, count)) for name, first, count in (WATER, SAND)]
    pairs = {(l['primary_tileset'], l['secondary_tileset']): None for l in decomp.layouts().values()
             if l['primary_tileset'] == 'gTileset_General'}
    out, falls = {}, set()
    for names in pairs:
        pair = decomp.pair(*names)
        total = 640 + (len(pair.s.metatiles) if pair.s else 0)
        metas = [m for m in range(total) if any(416 <= (e & 0x3ff) < 482 for e in pair.meta(m)[0])]
        views = [(m, layers, backdrop) for m in metas
                 for layers in ((0, 1), (0,), (1,)) for backdrop in (False, True)]
        still = {first + i: pair.p.tile_pixels(first + i) for first, pics in parts for i in range(len(pics[0]))}
        frames = collections.defaultdict(list)
        for step, pictures in enumerate(STEPS):
            forwards = (step - FIRST) // 2 % 8
            pair._renders = {}
            for (first, pics), n in zip(parts, pictures):
                for i in range(len(pics[n])):
                    pair._tiles[first + i] = pics[forwards if first + i in FALL else n][i]
            for view in views:
                frames[view].append(B.key16(pair.render(view[0], view[1], backdrop=view[2])))
        pair._tiles.update(still)
        pair._renders = {}
        for (m, *_), keys in frames.items():
            if len(set(keys)) > 1:
                out.setdefault(keys[FIRST], tuple(keys))
                if any((e & 0x3ff) in FALL for e in pair.meta(m)[0]):
                    falls.add(keys[FIRST])
    return out, falls


def pixels(key):
    """A tile key as its 16x16 picture (every pixel is drawn twice each way)."""
    return Image.frombytes('RGBA', (B.TS, B.TS), key).resize((16, 16), Image.NEAREST)


def rgba(im):
    data = im.tobytes()
    return [tuple(data[i:i + 4]) for i in range(0, len(data), 4)]


def nearest(key, pictures):
    """The steps of a tile that is a FireRed metatile but for its rock: FireRed's
    water with the tile's own pixels wherever the two differ."""
    ours = rgba(pixels(key))
    if any(p[3] < 255 for p in ours):
        return None
    best = None
    for first in pictures:
        theirs = rgba(pixels(first))
        off = [i for i in range(256) if ours[i] != theirs[i]]
        if len(off) <= NEAR and (best is None or len(off) < len(best[0])):
            best = (off, first)
    if not best:
        return None
    out = []
    for step in pictures[best[1]]:
        im = pixels(step)
        for i in best[0]:
            im.putpixel((i % 16, i // 16), ours[i])
        out.append(im.resize((B.TS, B.TS), Image.NEAREST).tobytes())
    return tuple(out) if len(set(out)) > 1 else None


def animation(extra, steps, props, fall=False):
    """Tiled animation frames for the pictures, adding their tiles."""
    ms = STEP
    if steps[::2] == steps[1::2]:
        steps, ms = steps[::2], STEP * 2
    if steps[:8] == steps[8:]:
        steps = steps[:8]
    if fall:
        ms = FALL_STEP
    return [{'duration': ms, 'tileid': extra.get(k, props)} for k in steps]


#: Rocks standing in the deep water (gen3_outside), as drawn by hand on the mainland.
ROCKS = {5277, 5278, 5293, 5294, 5325, 5326, 5341, 5342}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    pictures, falls = animated_pictures(frlg_decomp.Decomp(str(B.DEFAULT_DECOMP)))
    print(f'{len(pictures)} animated pictures in FireRed')
    extra = B.ExtraTileset()
    before = len(extra.tiles)
    animated = 0
    for name in MASTERS:
        path = pathlib.Path(B.__file__).parent / f'{name}.json'
        master = json.loads(path.read_text())
        used = {g & 0x1fffffff for l in master['layers'] if l['type'] == 'tilelayer' for g in l['data']}
        first_extra = next(t['firstgid'] for t in master['tilesets'] if B.EXTRA_NAME in t['source'])
        repaint = {}
        for ts in master['tilesets']:
            src = pathlib.PurePosixPath(ts['source']).stem
            ts_path = B.lib.resolve_tileset_json(src)
            j = json.loads(ts_path.read_text())
            moving = {i for t in j.get('tiles', []) if t.get('animation')
                      for i in [t['id']] + [fr['tileid'] for fr in t['animation']]} if src != B.EXTRA_NAME else set()
            for tid, key, props in B.tileset_tiles(j, ts_path.parent / j['image']):
                if ts['firstgid'] + tid not in used or tid in moving:
                    continue
                if src == B.EXTRA_NAME and tid >= before:
                    continue
                steps = pictures.get(key) or (
                    nearest(key, pictures) if src == 'gen3_outside' and tid in ROCKS else None)
                if not steps:
                    continue
                own = tid if src == B.EXTRA_NAME else extra.get(key, props)
                frames = animation(extra, steps, props, key in falls)
                # The first tile with this picture is the frame; the tile itself must be one of them.
                same = extra.get(key, props)
                frames = [{**fr, 'tileid': own} if fr['tileid'] == same else fr for fr in frames]
                assert own in [fr['tileid'] for fr in frames], (src, tid)
                animated += extra.animation.get(own) != frames
                extra.animation[own] = frames
                if src != B.EXTRA_NAME:
                    repaint[ts['firstgid'] + tid] = first_extra + own
        cells = 0
        repaint[first_extra + FOAM] = first_extra + FALLING
        for layer in master['layers']:
            if layer['type'] == 'tilelayer':
                for i, g in enumerate(layer['data']):
                    new = repaint.get(g & 0x1fffffff)
                    if new:
                        layer['data'][i] = new | (g & 0xe0000000)
                        cells += 1
        print(f'{name}: {cells} cells repainted from {B.EXTRA_NAME}')
        if cells and not args.dry_run:
            tiled_json.write(path, master)
    print(f'{B.EXTRA_NAME}: {animated} tiles animated, {len(extra.tiles) - before} frames added')
    if not args.dry_run and (animated or len(extra.tiles) > before):
        extra.save()


if __name__ == '__main__':
    main()
