#!/usr/bin/env python3
"""
Scenery the masters draw over people that FRLG draws under them.

- `UNDER`: outdoor tiles on `middle` whose metatiles are of the covered kind (the flower boxes under Vermilion's
  windows, the foot of Route 12's gatehouse). They go on `ground`, and the wall that was there one down, on `subground`.
- `FEET`: the feet of the POWER PLANT's pylons, on `top`, where nothing is solid: one could walk through them.
- `raised`: the dungeons' tiles on `top` that FRLG has under people who are higher up. It draws whoever stands at an
  elevation of `HIGH` over the top of a metatile, so the snowy edges of Seafoam's ledges are under their feet.
- The back of the Pokémon Fan Club's sofa, on `top`: FRLG draws it over people, but the two who sit there are an
  elevation higher and so over it. Ours have no elevations, so the sofa goes under everyone.

It works on the masters as they are; run again it changes nothing:

    python3 worlds/kanto/master/maps/frlg_layers.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

import build_kanto_frlg as B  # noqa: E402
import frlg_decomp as F  # noqa: E402
import frlg_puzzles as P  # noqa: E402

UNDER = {'VermilionCity': range(8977, 8990), 'Route12': range(614, 617)}
FEET = range(11843, 11847)   # nowhere else in Kanto
HIGH = {4, 6, 8, 10, 12}   # sElevationToPriority (event_object_movement.c) 1: over the top layer
ANY = {0, 15}              # keeps the elevation one came with
SOFA = ('VermilionCityPokemonFanClub', ((5, 3), (6, 3)))


def outdoors():
    m = P.MasterText(HERE / 'kanto.json')
    width = m.data['width']
    rooms = {o['name']: o for l in m.data['layers'] if l['name'] == 'maps' for o in l['objects']}
    layers = {l['name']: l['data'] for l in m.data['layers'] if l['type'] == 'tilelayer'}
    for name, gids, above in [*((n, g, 'middle') for n, g in UNDER.items()), (None, FEET, 'top')]:
        x0, y0, w, h = (int(rooms[name][k]) // B.TS for k in ('x', 'y', 'width', 'height')) if name \
            else (0, 0, width, m.data['height'])
        for y in range(y0, y0 + h):
            for x in range(x0, x0 + w):
                gid = layers[above][y * width + x]
                if gid not in gids:
                    continue
                wall = m.gid('ground', x, y)
                if wall:
                    m.tile('subground', x, y, wall)
                m.tile('ground', x, y, gid)
                m.tile(above, x, y, 0)
    return m


def raised():
    m = P.MasterText(B.DUNGEON_MASTER)
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    width = m.data['width']
    layers = {l['name']: list(l['data']) for l in m.data['layers'] if l['type'] == 'tilelayer'}
    names = {P.loc_name(p.name): p.name for p in (d.root / 'data/maps').iterdir() if p.is_dir()}
    moved = 0
    for o in next(l for l in m.data['layers'] if l['name'] == 'maps')['objects']:
        if o['name'] not in names:
            continue
        fm = d.load_map(names[o['name']])
        x0, y0, w, h = (int(o[k]) // B.TS for k in ('x', 'y', 'width', 'height'))
        px, py = (w - fm.w) // 2, (h - fm.h) // 2   # the border the build put round it
        for y in range(fm.h):
            for x in range(fm.w):
                i = (y0 + py + y) * width + x0 + px + x
                if not layers['top'][i]:
                    continue
                # Whoever it can be drawn over: someone on it, and the head of someone below it.
                there = {fm.elevation(x, y + n) for n in (0, 1) if fm.in_bounds(x, y + n) and not fm.collision(x, y + n)}
                if there & HIGH and there <= HIGH | ANY:
                    assert not layers['ground'][i], f"{o['name']} ({x}, {y}): ground is taken"
                    layers['ground'][i], layers['top'][i] = layers['top'][i], 0
                    moved += 1
    if moved:
        m.tiles('ground', layers['ground'])
        m.tiles('top', layers['top'])
        print(f'{moved} tiles put under people')
    return m


def sofa():
    m = P.MasterText(B.INSIDE_MASTER)
    name, tiles = SOFA
    ox, oy = m.location(name)
    for x, y in tiles:
        gid = m.gid('top', ox + x, oy + y)
        if gid:
            m.tile('subground', ox + x, oy + y, gid)
            m.tile('top', ox + x, oy + y, 0)
    return m


if __name__ == '__main__':
    for master in (outdoors(), raised(), sofa()):
        print(master.path.name, 'written' if master.save() else 'unchanged')
