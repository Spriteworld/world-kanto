#!/usr/bin/env python3
"""Keep the hand-made rooms of kanto_inside.json as FireRed draws them.

The hero's and the rival's houses, Oak's lab, Viridian's house, the Gyms and the shared Pokémon Center and Poké Mart
were drawn by hand before build_kanto_frlg.py, which leaves them alone: scripts, trainers and doors are tied to them.
This redraws every tile that isn't FRLG's (its picture, or whether it blocks) in place, and touches no other:

- KEEP: what we have and FRLG's map hasn't: the doors and lasers the `placeables` lift off the map, and the Center's
  left-hand seats, where FRLG has the escalator.
- the way out of each room goes on FRLG's mat, and the hero's stairs on FRLG's stairs (EXITS, STAIRS).
- the Poké Mart's shoppers are placed for each town's variant, and Pewter Gym's guide and Celadon Gym's trees.
- there is no upstairs in any Pokémon Center, so One Island's and Indigo Plateau's have their escalator taken out
  (ESCALATORS): the builder draws those two, so run this again after it.

    python3 worlds/kanto/master/maps/frlg_rooms.py && python3 worlds/kanto/master/maps/frlg_warps.py \
        && python3 worlds/_mapbuild/update_maps.py kanto
"""
import collections
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
TS = 32
BLACK = 1     # solid black
LAYERS = ('floor', 'water', 'subground', 'ground', 'middle', 'top')

# The shared rooms, drawn from one town's.
SHARED = {'ViridianCity_PokemonCenter_1F': ('PokemonCenter', (1, 1)), 'ViridianCity_Mart': ('PokeMart', (0, 1))}
# room -> rectangles (x, y, w, h) of it that stay as they are.
KEEP = {
    'PokemonCenter': [(0, 5, 5, 5)],
    'ProfLab': [(5, 2, 2, 1)],                                  # the Pokédexes
    'VermilionGym': [(3, 6, 5, 2), (0, 21, 11, 7)],
    'CinnabarGym': [(26, 8, 2, 2), (27, 10, 2, 1), (17, 8, 2, 2), (18, 10, 2, 1), (17, 15, 2, 2),
                    (18, 17, 2, 1), (11, 21, 1, 3), (5, 16, 2, 2), (6, 18, 2, 1), (5, 8, 2, 2), (6, 10, 2, 1)],
}
# room -> the stairs' warp, its place, and the place the other floor's stairs lead to (`warp-dir` is the way off them).
STAIRS = {'HeroHouseF1': 'HeroHouseF2Entry', 'HeroHouseF2': 'HeroHouseF1Entry'}
# Generated Centers: the escalator's top left tile, and its warp and place.
ESCALATORS = {'OneIslandPokemonCenterF1': ((0, 4), ()),
              'IndigoPlateauPokemonCenterF1': ((0, 13), ('IndigoPlateauPokemonCenterF1Warp2', 'IndigoPlateauPokemonCenterF1W2'))}
SEATS = {'PalletGarySister': ('RivalHouse', 6, 5)}      # Daisy, at the table until she has given the Town Map
CUT_TREES = {'CeladonCity_Gym': 'CeladonGym'}
SHOPS = '_Mart'


def tiles_of(master, B, extra):
    """gid -> (picture as RGB, its alpha, properties) of the master's tilesets."""
    out, last = {}, None
    for ts in master['tilesets']:
        stem = pathlib.PurePosixPath(ts['source']).stem
        if stem == B.EXTRA_NAME:
            last = ts['firstgid']
            continue
        path = B.lib.resolve_tileset_json(stem)
        j = json.loads(path.read_text())
        for tid, k, p in B.tileset_tiles(j, path.parent / j['image']):
            out[ts['firstgid'] + tid] = (k, p)
    return lambda gid: out.get(gid) or ((extra.tiles[gid - last][0], extra.tiles[gid - last][1]) if last and gid >= last
                                        and gid - last < len(extra.tiles) else None)


def seen(cell, tile, B):
    """What a tile of the map looks like and does: its layers' pictures on one another, and their properties."""
    from PIL import Image
    im, props = Image.new('RGBA', (TS, TS), (0, 0, 0, 255)), {}
    for name, gid in zip(LAYERS, cell):
        t = gid and tile(gid & 0x1FFFFFFF)
        if t:
            im.alpha_composite(Image.frombytes('RGBA', (TS, TS), t[0]))
            if name != 'top':
                props.update(t[1])
    return im.convert('RGB').resize((16, 16), 0).tobytes(), {k: v for k, v in props.items() if v and k in RULES}


RULES = ('ge_collide', 'ge_collide_up', 'ge_collide_down', 'ge_collide_left', 'ge_collide_right', 'sw_spin', 'sw_stop', 'sw_slide')


def rooms(B):
    """(FRLG map, our room, offset) of every hand-made room."""
    for fn, (key, name, off) in B.HAND_EVENTS.items():
        if key == 'inside':
            yield fn, name, off
    for fn, (name, off) in SHARED.items():
        yield fn, name, off


def exits(fm):
    """FRLG's working mat: the one tile of it that has the mat's behaviour."""
    return next((w['x'], w['y']) for w in fm.json['warp_events'] if fm.behavior(w['x'], w['y']) == 0x65)


def prop(o, name, value):
    hit = next((p for p in o['properties'] if p['name'] == name), None)
    if hit:
        hit['value'] = value
    else:
        o['properties'] = sorted(o['properties'] + [{'name': name, 'type': 'string', 'value': value}], key=lambda p: p['name'])


def redraw(m, B, extra, d):
    tile, cat = tiles_of(m, B, extra), B.Catalogue(m, extra)
    layers = [B.layer(m, n)['data'] for n in LAYERS]
    where = {o['name']: [int(o[k]) // TS for k in ('x', 'y', 'width', 'height')] for o in B.layer(m, 'maps')['objects']}
    width, count = m['width'], collections.Counter()
    for fn, name, (dx, dy) in rooms(B):
        fm, (x0, y0, w, h) = d.load_map(fn), where[name]
        new = B.convert_tiles(fm, cat)
        for y in range(h):
            for x in range(w):
                if any(a <= x < a + c and b <= y < b + e for a, b, c, e in KEEP.get(name, ())):
                    continue
                fx, fy, i = x - dx, y - dy, (y0 + y) * width + x0 + x
                inside = 0 <= fx < fm.w and 0 <= fy < fm.h
                want = tuple(new[n][fy * fm.w + fx] if inside and n in new else 0 for n in LAYERS) if inside \
                    else (BLACK, 0, 0, 0, 0, 0)
                have = tuple(l[i] for l in layers)
                if inside and new['water'][fy * fm.w + fx] and have[1]:
                    continue      # the animated water: another frame of the same
                if have != want and seen(have, tile, B) != seen(want, tile, B):
                    for l, gid in zip(layers, want):
                        l[i] = gid
                    count[name] += 1
    return count


def no_escalators(m, B):
    where = {o['name']: (int(o['x']) // TS, int(o['y']) // TS) for o in B.layer(m, 'maps')['objects']}
    layers = {n: B.layer(m, n)['data'] for n in LAYERS}
    center = where['PokemonCenter']
    # The shared Center's floor along its left wall, and beside it.
    floor = [layers['floor'][(center[1] + 5) * m['width'] + center[0] + x] for x in (1, 2)]
    objects = B.layer(m, 'interactions')
    for name, ((x, y), gone) in ESCALATORS.items():
        for j in range(3):
            for i, gid in enumerate(floor):
                at = (where[name][1] + y + j) * m['width'] + where[name][0] + x + i
                for n in LAYERS:
                    layers[n][at] = gid if n == 'floor' else 0
        objects['objects'] = [o for o in objects['objects'] if o['name'] not in gone]


def move_warps(m, B, d):
    objects = B.layer(m, 'interactions')['objects']
    where = {o['name']: [int(o[k]) // TS for k in ('x', 'y', 'width', 'height')] for o in B.layer(m, 'maps')['objects']}

    def put(o, x, y):
        o['x'], o['y'], o['width'], o['height'] = x * TS, y * TS, TS, TS

    for fn, name, (dx, dy) in rooms(B):
        fm, (x0, y0, w, h) = d.load_map(fn), where[name]
        here = [o for o in objects if x0 <= o['x'] // TS < x0 + w and y0 <= o['y'] // TS < y0 + h]
        stairs = STAIRS.get(name)
        for o in here:
            to_stairs = stairs and any(p['name'] == 'warp-location' and p['value'] in STAIRS.values() for p in o.get('properties', []))
            if o['type'] == 'warp' and not to_stairs or o['type'] == 'warpLocation' and o['name'] != stairs:
                x, y = exits(fm)
                put(o, x0 + dx + x, y0 + dy + y)
                if o['type'] == 'warp':
                    prop(o, 'warp-style', 'mat_down')
            elif o['type'] in ('warp', 'warpLocation'):
                events = {(e['x'], e['y']) for e in fm.json['warp_events']}
                x, y = next(e for e in events if fm.behavior(*e) in B.STAIRS_OFF)
                if o['type'] == 'warpLocation':
                    x, y, side = B.beside_stairs(fm, x, y, events)
                    prop(o, 'warp-dir', side)
                put(o, x0 + dx + x, y0 + dy + y)


def signs(m, B, d, ev):
    """Put each sign the builder gave these rooms on the tile FRLG has it on; people who sit are on FRLG's chair."""
    objects = B.layer(m, 'interactions')['objects']
    where = {o['name']: [int(o[k]) // TS for k in ('x', 'y', 'width', 'height')] for o in B.layer(m, 'maps')['objects']}
    for fn, name, (dx, dy) in rooms(B):
        (x0, y0, w, h), fm = where[name], d.load_map(fn)
        spots = collections.defaultdict(list)
        for e in B.E.classify(fm.json, ev.scripts, ev.trainers, d.item_ball_item, ev.species):
            if e.kind == 'sign' and e.data.get('text'):
                spots[e.data['text']].append((x0 + dx + e.x, y0 + dy + e.y))
        for o in objects:
            if o['type'] != 'sign' or not B.is_gen(o) or not (x0 <= o['x'] // TS < x0 + w and y0 <= o['y'] // TS < y0 + h):
                continue
            free = spots.get(B.props_of(o).get('text'))
            if free:
                at = min(free, key=lambda t: abs(t[0] - o['x'] // TS) + abs(t[1] - o['y'] // TS))
                free.remove(at)
                if at != (o['x'] // TS, o['y'] // TS):
                    print(f'  {o["name"]} moved to', (at[0] - x0, at[1] - y0))
                o['x'], o['y'] = at[0] * TS, at[1] * TS
    for name, (room, x, y) in SEATS.items():
        o = next(o for o in objects if o['name'] == name)
        o['x'], o['y'] = (where[room][0] + x) * TS, (where[room][1] + y) * TS


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B

    d = B.F.Decomp(str(B.DEFAULT_DECOMP))
    m, extra = json.loads(B.INSIDE_MASTER.read_text()), B.ExtraTileset()
    print('tiles redrawn', dict(redraw(m, B, extra, d)), f'{extra.added} new {B.EXTRA_NAME} tiles')
    no_escalators(m, B)
    move_warps(m, B, d)

    where = {o['name']: (int(o['x']) // TS, int(o['y']) // TS) for o in B.layer(m, 'maps')['objects']}
    objects, nxt, ev = B.layer(m, 'interactions')['objects'], B.next_id_fn(m), B.Events(d, extra)
    names = {o['name'] for o in objects}
    for fn, room in CUT_TREES.items():
        trees = [o for o in d.load_map(fn).json['object_events'] if o['graphics_id'] == 'OBJ_EVENT_GFX_CUT_TREE']
        for i, o in enumerate(trees, 1):
            if f'{room}CutTree{i}' not in names:
                objects.append(B.obj(nxt(), f'{room}CutTree{i}', 'cutTree', where[room][0] + o['x'], where[room][1] + o['y'], {}))
    places = [(fn, name, off, None) for fn, (_, name, off) in B.HAND_EVENTS.items() if fn == 'PewterCity_Gym'] \
        + [(fn, name, off, variant) for fn, (_, name, off, variant) in B.VARIANT_EVENTS.items() if fn.endswith(SHOPS)]
    for fn, name, (dx, dy), variant in places:
        base, fm = name + B.variant_name(variant), d.load_map(fn)
        if any(o['type'] == 'npc' and B.is_gen(o) and o['name'].startswith(base) for o in objects):
            continue      # placed by an earlier run, or by the builder
        old = {o['id'] for o in objects}
        ev.place(fn, m, nxt, where[name][0] + dx, where[name][1] + dy, fm.json, fm.w, fm.h,
                 base, False, variant)
        objects[:] = [o for o in objects if o['id'] in old or o['type'] != 'sign']     # the signs are there
    signs(m, B, d, ev)
    ev.report()
    extra.save()
    B.tiled_layout(m)
    B.tiled_json.write(B.INSIDE_MASTER, m)


if __name__ == '__main__':
    main()
