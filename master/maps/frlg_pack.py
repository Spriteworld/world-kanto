#!/usr/bin/env python3
"""
Put the locations of kanto_dungeons.json close together, the floors of a place next to each other. build_kanto_frlg.py
adds new locations below the others and leaves a hole where one was, so this is the last step after it (and after
frlg_shared.py). It moves a location with its tiles and objects; what's in one stays as it is, and so do the maps made
from it. The same locations always get the same places, so a rerun changes nothing:

    python3 worlds/kanto/master/maps/frlg_pack.py && python3 worlds/_mapbuild/update_maps.py kanto dungeons
"""
import json
import math
import pathlib
import random
import re
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))  # by the checkout's path: Python's own entry follows the worlds/ symlink

import build_kanto_frlg as B  # noqa: E402

TS = B.TS
MASTER = HERE / 'kanto_dungeons.json'
GAP = 1                             # empty tiles between two locations
WIDTHS = range(260, 341, 4)         # canvas widths to try
TRIES = 2500                        # changes of the order to try (about half a minute)
HEAT = 0.004                        # how readily a worse order is taken at first
SPREAD = 0.02                       # how much a place's floors being apart counts against the canvas's size


def place_of(name):
    """'MtMoonBF2' → 'MtMoon', 'MtEmberSummitPathF1' → 'MtEmber', 'LostCaveRoom3' → 'LostCave'."""
    return re.sub(r'(?<=[a-z])(B?F\d.*|Summit.*|RubyPath.*|SapphireRoom|Room\d+|Entrance|Back|Base|Fork|Path\d+|Center'
                  r'|North.*|South.*|East|West|Corridor|Deck|Kitchen|CaptainsOffice)$', '', name)


def lay(order, size, width):
    """Each location in turn as high up as it fits, then as far left. → ({name: (x, y)}, the height)"""
    free, pos, height = [(0, 0, width + GAP, 10 ** 6)], {}, 0
    for n in order:
        w, h = size[n][0] + GAP, size[n][1] + GAP
        spot = min(((y + h, x) for x, y, fw, fh in free if fw >= w and fh >= h), default=None)
        if spot is None:
            return None, None
        x, y = spot[1], spot[0] - h
        pos[n], height = (x, y), max(height, y + h - GAP)
        cut, whole = set(), []
        for r in free:
            a, b, c, d = r
            if x >= a + c or x + w <= a or y >= b + d or y + h <= b:
                whole.append(r)
                continue
            if x > a:
                cut.add((a, b, x - a, d))
            if x + w < a + c:
                cut.add((x + w, b, a + c - x - w, d))
            if y > b:
                cut.add((a, b, c, y - b))
            if y + h < b + d:
                cut.add((a, y + h, c, b + d - y - h))
        rects = whole + sorted(cut)
        free = whole + [r for r in sorted(cut) if not any(
            q is not r and q[0] <= r[0] and q[1] <= r[1] and q[0] + q[2] >= r[0] + r[2] and q[1] + q[3] >= r[1] + r[3]
            for q in rects)]
    return pos, height


def pack(size):
    """Places for {name: (w, h)}, the canvas small and each place's floors together. → (positions, width, height)"""
    area = sum(w * h for w, h in size.values())
    places = {}
    for n in sorted(size):
        places.setdefault(place_of(n), []).append(n)

    def cost(pos, w, h):
        spread = 0
        for names in places.values():
            x0, y0 = min(pos[n][0] for n in names), min(pos[n][1] for n in names)
            x1, y1 = max(pos[n][0] + size[n][0] for n in names), max(pos[n][1] + size[n][1] for n in names)
            spread += (x1 - x0) * (y1 - y0) - sum(size[n][0] * size[n][1] for n in names)
        return w * h / area + SPREAD * spread / area

    def attempt(order, width):
        pos, h = lay(order, size, width)
        return (cost(pos, width, h), pos, width, h) if pos else (float('inf'),)

    by_area = sorted(places, key=lambda p: (-sum(size[n][0] * size[n][1] for n in places[p]), p))
    order = [n for p in by_area for n in sorted(places[p], key=lambda n: (-size[n][1], -size[n][0], n))]
    best = now = min((attempt(order, w) for w in WIDTHS), key=lambda t: t[0])
    dice = random.Random(1)
    for i in range(TRIES):
        new, width = order[:], now[2] if dice.random() < .7 else dice.choice(WIDTHS)
        if dice.random() < .5:      # a whole place earlier or later
            p = dice.choice(by_area)
            rest = [n for n in new if n not in places[p]]
            at = dice.randrange(len(rest) + 1)
            new = rest[:at] + [n for n in new if n in places[p]] + rest[at:]
        else:                       # or one location
            n = new.pop(dice.randrange(len(new)))
            new.insert(dice.randrange(len(new) + 1), n)
        got = attempt(new, width)
        # A worse one is taken now and then, less often towards the end, so the search isn't stuck early.
        if got[0] <= now[0] or dice.random() < math.exp((now[0] - got[0]) / (HEAT * (1 - i / TRIES))):
            now, order = got, new
        if now[0] < best[0]:
            best = now
    return best[1:]


def move(m, pos, width, height):
    """Move the locations to `pos`, on a canvas of that size."""
    maps = B.layer(m, 'maps')['objects']
    was = {o['name']: tuple(int(o[k]) // TS for k in ('x', 'y', 'width', 'height')) for o in maps}
    assert len(was) == len(maps), 'two locations have the same name'
    old = m['width']
    owner = {}
    for n, (x, y, w, h) in was.items():
        for r in range(y, y + h):
            for c in range(x, x + w):
                assert owner.setdefault((c, r), n) == n, f'{n} lies over {owner[c, r]}'
    for l in m['layers']:
        if l['type'] == 'tilelayer':
            lost = [i for i, g in enumerate(l['data']) if g and (i % old, i // old) not in owner]
            assert not lost, f"{l['name']}: {len(lost)} tiles outside every location"
            data = [0] * (width * height)
            for n, (x, y, w, h) in was.items():
                X, Y = pos[n]
                for r in range(h):
                    data[(Y + r) * width + X:(Y + r) * width + X + w] = l['data'][(y + r) * old + x:(y + r) * old + x + w]
            l['data'], l['width'], l['height'] = data, width, height
        elif l['name'] != 'maps':
            for o in l['objects']:
                n = owner.get((int(o['x'] // TS), int(o['y'] // TS)))
                assert n, f"{o['name']} is outside every location"
                o['x'] += (pos[n][0] - was[n][0]) * TS
                o['y'] += (pos[n][1] - was[n][1]) * TS
    for o in maps:
        o['x'], o['y'] = pos[o['name']][0] * TS, pos[o['name']][1] * TS
    m['width'], m['height'] = width, height


def main():
    m = json.loads(MASTER.read_text(encoding='utf-8'))
    size = {o['name']: (int(o['width']) // TS, int(o['height']) // TS) for o in B.layer(m, 'maps')['objects']}
    area = sum(w * h for w, h in size.values())
    before = m['width'], m['height']
    pos, width, height = pack(size)
    move(m, pos, width, height)
    B.tiled_json.write(MASTER, m)
    print(f'{len(size)} locations: canvas {before[0]}x{before[1]} ({area / before[0] / before[1]:.0%} used) → '
          f'{width}x{height} ({area / width / height:.0%})')


if __name__ == '__main__':
    main()
