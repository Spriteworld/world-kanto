#!/usr/bin/env python3
"""
FRLG's sandbars on Routes 20 and 21, drawn in kanto.json: without them the fishers on them stand in the sea. The routes
are hand-made, so build_kanto_frlg.py doesn't draw them. The tiles come from the Sevii Islands, which are built from the
same FRLG metatiles. A second run changes nothing:

    python3 worlds/kanto/master/maps/frlg_sandbars.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

# Where each map's top-left tile is in kanto.json, and how much of it to look at: Seafoam's own beach is drawn by hand.
ROUTES = {'Route20': ((104, 397), 50), 'Route21_North': ((80, 297), None), 'Route21_South': ((80, 347), None)}
SAND = {268, 269, 270, 276, 277, 278, 284, 285, 286, 293, 294, 301, 302}


def sandbars(d):
    """{(x, y) in kanto.json: metatile}"""
    out = {}
    for name, ((ox, oy), width) in ROUTES.items():
        fm = d.load_map(name)
        for y in range(fm.h):
            for x in range(width or fm.w):
                if fm.metatile(x, y) in SAND:
                    out[ox + x, oy + y] = fm.metatile(x, y)
    return out


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_sevii as sevii
    from frlg_puzzles import MasterText
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    m = MasterText(HERE / 'kanto.json')
    width = m.data['width']
    layers = {l['name']: list(l['data']) for l in m.data['layers'] if l['type'] == 'tilelayer'}
    tiles = {}
    for name, ((ox, oy), _, _) in sevii.FRAMES.items():
        fm = d.load_map(name)
        for y in range(fm.h):
            for x in range(fm.w):
                if fm.metatile(x, y) in SAND and fm.walkable(x, y):
                    tiles.setdefault(fm.metatile(x, y), [layers[l][(oy + y) * width + ox + x] for l in layers])
    cells = sandbars(d)
    missing = set(cells.values()) - set(tiles)
    assert not missing, f'no Sevii tile for metatiles {sorted(missing)}'
    for (x, y), metatile in cells.items():
        for l, gid in zip(layers, tiles[metatile]):
            layers[l][y * width + x] = gid
    for l, data in layers.items():
        m.tiles(l, data)
    print(m.path.name, f'{len(cells)} sandbar tiles,', 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
