#!/usr/bin/env python3
"""
One map for the rooms that are the same room: the Sevii Islands' and the S.S. Anne's cabins. FRLG has a map for every
house, harbor, Pokémon Center, Mart and cabin, and for every floor of Navel Rock's stairs; build_kanto_frlg.py makes them all, and this puts the ones with the same
tiles together (`GROUPS`), as Kanto's `PokemonCenter` and `PokeMart` are: the doors into them name a variant
(`warp-variant`), and what only one of them has asks for it (`only_if` a variant). The Centers and Marts join Kanto's own.

It works on the masters as they are, after build_kanto_frlg.py and the other frlg_*.py; only frlg_pack.py comes later. Run again it finds
nothing left to put together:

    python3 worlds/kanto/master/maps/frlg_shared.py && python3 worlds/kanto/master/maps/frlg_pack.py \
        && python3 worlds/_mapbuild/update_maps.py kanto
"""
import copy
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))  # by the checkout's path: Python's own entry follows the worlds/ symlink

import build_kanto_frlg as B  # noqa: E402

TS = B.TS
PREFIX = 'Kanto'


def snake(name):
    return re.sub(r'(?<=[a-z0-9])(?=[A-Z])', '_', name).lower()


def rooms(*names, drop=''):
    """{location: its variant}, the variant without `drop` ('OneIslandHarbor' → 'one_island')."""
    return {n: snake(n.removesuffix(drop)) for n in names}


def cabins(**floors):
    """The S.S. Anne's cabins of some floors: {'SSAnneF1Room2': 'f1_room2'}."""
    return {f'SSAnne{f}Room{i}': f'{f.lower()}_room{i}' for f, count in floors.items() for i in range(1, count + 1)}


ISLANDS = ('One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven')
BASE, SUMMIT = 'NavelRockBasePathBF', 'NavelRockSummitPathF'

# Shared location → `master`, the locations it stands for with their variants, and the names of the spots their doors
# lead to: `(x, y): name`, in tiles of theirs. With `at` it is a location made by hand, their (0, 0) is there in it, and
# what it has itself (`own`: the ends of their objects' names) stays theirs.
GROUPS = {
    'SeviiHouse': {
        'master': 'inside',
        'rooms': rooms('OneIslandHouse1', 'OneIslandHouse2', 'TwoIslandHouse', 'CapeBrinkHouse', 'ThreeIslandHouse2',
                       'ThreeIslandHouse3', 'ThreeIslandHouse4', 'ThreeIslandHouse5', 'FourIslandHouse1',
                       'FourIslandHouse2', 'FiveIslandHouse1', 'FiveIslandHouse2', 'SixIslandHouse', 'WaterPathHouse2',
                       'SevaultCanyonHouse'),
        'spots': {(4, 6): 'SeviiHouseEntry'},
    },
    'PokemonCenter': {
        'master': 'inside', 'at': (1, 1),
        'rooms': rooms(*(f'{i}IslandPokemonCenterF1' for i in ISLANDS[1:]), drop='PokemonCenterF1'),
        'spots': {(7, 7): 'PokemonCenterEntry'},
        'own': r'W0|Warp0|Counter\d|NurseJoy|Heal|WhiteOut|PC',
    },
    'PokeMart': {
        'master': 'inside', 'at': (0, 1),
        'rooms': rooms(*(f'{i}IslandMart' for i in ('Three', 'Four', 'Six', 'Seven')), drop='Mart'),
        'spots': {(4, 6): 'PokeMartEntry'},
        'own': r'W0|Warp0|Counter\d|Clerk',      # what the clerk sells: `martStock` in worlds/kanto/items.js
    },
    'SeviiHarbor': {
        'master': 'dungeons',
        'rooms': rooms(*(f'{i}IslandHarbor' for i in ISLANDS), 'NavelRockHarbor', 'BirthIslandHarbor', drop='Harbor'),
        'spots': {(8, 3): 'SeviiHarborEntry', (8, 5): 'SeviiHarborFerry'},
    },
    # Navel Rock's stairs are two rooms by turns, down to Lugia and up to Ho-Oh.
    'NavelRockPath1': {
        'master': 'dungeons',
        'rooms': rooms(*(f'{BASE}{n}' for n in range(1, 12, 2)), *(f'{SUMMIT}{n}' for n in (2, 4))),
        'spots': {(22, 15): 'NavelRockPath1Left', (24, 15): 'NavelRockPath1Right'},
    },
    'NavelRockPath2': {
        'master': 'dungeons',
        'rooms': rooms(*(f'{BASE}{n}' for n in range(2, 11, 2)), *(f'{SUMMIT}{n}' for n in (3, 5))),
        'spots': {(22, 15): 'NavelRockPath2Upper', (23, 16): 'NavelRockPath2Lower'},
    },
    # The S.S. Anne has two kinds of cabin: 1F's, and the one of 2F and B1F. Their names start with a floor of the
    # ship's, so the town map (townmap.py's dungeon_place) knows them for the ship.
    'SSAnneF1Cabin': {'master': 'dungeons', 'rooms': cabins(F1=7), 'spots': {(2, 2): 'SSAnneF1CabinEntry'}},
    'SSAnneF2Cabin': {'master': 'dungeons', 'rooms': cabins(F2=6, BF1=5), 'spots': {(4, 6): 'SSAnneF2CabinEntry'}},
}


def objects(m):
    return [(l, o) for l in m['layers'] if l['type'] == 'objectgroup' and l['name'] != 'maps' for o in l['objects']]


def box(o):
    return tuple(int(round(o[k] / TS)) for k in ('x', 'y', 'width', 'height'))


def within(o, room):
    x, y, w, h = box(room)
    return x * TS <= o['x'] < (x + w) * TS and y * TS <= o['y'] < (y + h) * TS


def tiles(m, room):
    x, y, w, h = box(room)
    return [[l['data'][r * m['width'] + x: r * m['width'] + x + w] for r in range(y, y + h)]
            for l in m['layers'] if l['type'] == 'tilelayer']


def get(o, name):
    return next((p['value'] for p in o['properties'] if p['name'] == name), None)


def put(o, prop):
    """Set a property, in alphabetical order."""
    o['properties'] = sorted([p for p in o['properties'] if p['name'] != prop['name']] + [prop], key=lambda p: p['name'])


def lead(o, doors):
    """Send a warp object, and the `warp_player`s in a script, where the place they led to is now."""
    to = doors.get((get(o, 'warp'), get(o, 'warp-location')))
    if to:
        for name, value in zip(('warp', 'warp-location', 'warp-variant'), to):
            put(o, B.tprop(name, value))
    for p in o.get('properties', []):
        if p['name'] in ('script', 'map-settings'):
            _script(p['value'], doors)


def _script(v, doors):
    if isinstance(v, list):
        for x in v:
            _script(x, doors)
    elif isinstance(v, dict):
        c = v.get('value')
        to = v.get('propertytype') == 'cmd-warp_player' and doors.get((c.get('map'), c.get('anchor')))
        if to:
            c.update(map=to[0], anchor=to[1], variant=to[2])
            v['value'] = dict(sorted(c.items()))
        for x in v.values():
            _script(x, doors)


def shift_spawns(v, dx, dy):
    """People a script puts on the map stand at the map's own tiles."""
    if isinstance(v, list):
        for x in v:
            shift_spawns(x, dx, dy)
    elif isinstance(v, dict):
        if v.get('propertytype') == 'cmd-spawn_npc':
            v['value']['x'] += dx
            v['value']['y'] += dy
        for x in v.values():
            shift_spawns(x, dx, dy)


def limit(o, variant):
    """Only there in one variant. An object has one `only_if`: a flag it asked for is asked by its script instead."""
    old = get(o, 'only_if')
    if old and old['type'] != 'variant':
        assert o['type'] == 'trigger' and old['type'] == 'flag' and old.get('comparison', 'eq') == 'eq' \
            and len(old['value']) == 1 and 'key' not in old and get(o, 'script-repeatable'), o['name']
        put(o, {'name': 'script', 'type': 'list',
                'value': [B.cmd('if_flag', key=old['value'][0]['value'], then=get(o, 'script'))]})
    if o['type'] == 'sign':     # a sign is there whatever its `only_if` says
        o['type'] = 'trigger'
        text = get(o, 'text')
        o['properties'] = [p for p in o['properties'] if p['name'] != 'text']
        put(o, {'name': 'script', 'type': 'list', 'value': [B.cmd('text', text=text)]})
        put(o, B.tprop('script-repeatable', True))
    put(o, B.only_if_variant(variant))


def title(variant):
    """'one_island_house1' → 'One Island House 1', 'navel_rock_base_path_bf2' → 'Navel Rock Base Path B2F', and a
    cabin's 'bf1_room2' → 'S.S. Anne B1F Room 2'."""
    cabin = re.fullmatch(r'(b?)f(\d)_room(\d)', variant)
    if cabin:
        return f'S.S. Anne {cabin[1].upper()}{cabin[2]}F Room {cabin[3]}'
    words = re.sub(r'(?<=[a-z])(\d)$', r' \1', variant.replace('_', ' ')).title()
    return re.sub(r'\b(B?)f ?(\d+)$', r'\1\2F', words, flags=re.I)


def merge(m, name, group):
    """Put a group's rooms together. → {(map, spot): (map, spot, variant)} of the ways into them."""
    maps = B.layer(m, 'maps')
    room = {o['name']: o for o in maps['objects']}
    found = [n for n in group['rooms'] if n in room]
    if not found:
        return {}
    assert len(found) == len(group['rooms']), f'{name}: only {found} are there'
    first = room[found[0]]
    alike = tiles(m, first)
    for n in found[1:]:
        assert tiles(m, room[n]) == alike, f'{n} is not the same room as {found[0]}'

    hand = 'at' in group
    shared = room[name] if hand else first
    dx, dy = group['at'] if hand else (0, 0)
    X, Y = box(shared)[0] + dx, box(shared)[1] + dy
    doors, made = {}, {}
    for n in found:
        x0, y0 = box(room[n])[:2]
        for l, o in objects(m):
            if not within(o, room[n]):
                continue
            assert B.is_gen(o), f"{o['name']} in {n} was made by hand"
            x, y = box(o)[0] - x0, box(o)[1] - y0
            if o['type'] == 'warpLocation':
                doors[PREFIX + n, o['name']] = (PREFIX + name, group['spots'][x, y], group['rooms'][n])
            made.setdefault(n, []).append((l, o, x, y))

    # What every one of them has, but for its name, is there once for all.
    def look(l, o, x, y):
        return json.dumps([l['name'], o['type'], x, y, o['width'], o['height'], o['properties']], sort_keys=True)
    everywhere = set.intersection(*({look(*e) for e in es} for es in made.values()))
    gone, moved, once = set(), [], set()
    for n in found:
        for l, o, x, y in made[n]:
            gone.add(o['id'])
            if hand and re.fullmatch(f"{n}({group['own']})", o['name']):
                continue
            key = look(l, o, x, y)
            if o['type'] == 'warpLocation':
                if hand or (x, y) in once:
                    continue
                once.add((x, y))
                o['name'] = group['spots'][x, y]
            elif key in everywhere:
                if key in once:
                    continue
                once.add(key)
                o['name'] = name + o['name'].removeprefix(n)
            else:
                limit(o, group['rooms'][n])
                for p in o['properties']:
                    if p['name'] == 'script':
                        shift_spawns(p['value'], dx, dy)
            o['x'], o['y'] = (X + x) * TS, (Y + y) * TS
            moved.append((l, o))
    for l in m['layers']:
        if l['type'] == 'objectgroup' and l['name'] != 'maps':
            l['objects'] = [o for o in l['objects'] if o['id'] not in gone] + [o for k, o in moved if k is l]

    settings = {n: get(room[n], 'map-settings') for n in found}
    if not hand:
        # Each has its own name and music.
        s = copy.deepcopy(settings[found[0]])
        rest = {n: {k: v for k, v in settings[n].items() if k != 'bgm'} for n in found}
        assert all(r == rest[found[0]] for r in rest.values()), f'{name}: their map-settings differ'
        s['variants'] = []
        for n in found:
            v = {'name': title(group['rooms'][n]) + (' Harbor' if name == 'SeviiHarbor' else ''), 'variant': group['rooms'][n]}
            if settings[n].get('bgm') != s.get('bgm'):
                v['bgm'] = settings[n].get('bgm', '')
            s['variants'].append({'propertytype': 'map-variant', 'type': 'class', 'value': dict(sorted(v.items()))})
        put(first, {'name': 'map-settings', 'propertytype': 'map-settings', 'type': 'class', 'value': dict(sorted(s.items()))})
        first['name'] = name
    away = [room[n] for n in found if hand or room[n] is not first]
    for o in away:
        x, y, w, h = box(o)
        for l in m['layers']:
            if l['type'] == 'tilelayer':
                for r in range(y, y + h):
                    l['data'][r * m['width'] + x: r * m['width'] + x + w] = [0] * w
    maps['objects'] = [o for o in maps['objects'] if not any(o is a for a in away)]
    print(f'{name}: {len(found)} rooms in one, {len(moved)} objects')
    return doors


def main():
    paths = {'outdoor': HERE / 'kanto.json', 'inside': HERE / 'kanto_inside.json', 'dungeons': HERE / 'kanto_dungeons.json'}
    masters = {k: json.loads(p.read_text(encoding='utf-8')) for k, p in paths.items()}
    doors = {}
    for name, group in GROUPS.items():
        doors.update(merge(masters[group['master']], name, group))
    if not doors:
        print('nothing to put together')
        return
    for key, m in masters.items():
        for l in m['layers']:
            for o in l.get('objects', []):
                if 'properties' in o:
                    lead(o, doors)
        text = json.dumps(m['layers'])
        left = {name for door in doors for name in door if f'"{name}"' in text}
        assert not left, f'{key}: still leads to {sorted(left)}'
        if key != 'outdoor':        # the canvas ends where build_kanto_frlg.py ends it
            rows = [o['y'] + o['height'] for o in B.layer(m, 'maps')['objects']]
            bottom = int(max(rows)) // TS
            for l in m['layers']:
                if l['type'] == 'tilelayer':
                    last = next((i for i in range(len(l['data']) - 1, -1, -1) if l['data'][i]), -1)
                    bottom = max(bottom, last // m['width'] + 1)
            B.resize_master(m, m['width'], bottom + 1)
            print(f"{key}: canvas {m['width']}x{m['height']}")
    for key, m in masters.items():      # none is written if one of them fails
        B.tiled_json.write(paths[key], m)


if __name__ == '__main__':
    main()
