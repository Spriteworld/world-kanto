#!/usr/bin/env python3
"""How the player goes through each warp: FireRed's doors, stairs and warp pads.

Gives the masters' `warp` objects two properties the game animates (character's src/utilities/warpStyles.js):

- `warp-style`: `door`, `stairs_up_right`, `stairs_up_left`, `stairs_down_right`, `stairs_down_left`, `pad` or
  `mat_right`, `mat_left`, `mat_up`, `mat_down`, from the metatile behaviour under FRLG's warp event (MB_WARP_DOOR 0x69,
  MB_*_STAIR_WARP 0x6C-0x6F, MB_REGULAR_WARP 0x67, MB_*_ARROW_WARP 0x62-0x65). A mat only takes the player when they
  walk on its way from it. FRLG gives a wide mat an event per tile, but only the middle works: its edges have no warp
  here. A warp without a style just fades (ladders, cave mouths).
- `door`: which of FRLG's door animations opens there (sDoorGraphics, field_door.c).

The build places `<Location>Warp<i>` on FRLG's warp event i, so those are looked up by it. The outdoor master is
drawn with its own tileset, so its doors go by the tile they are on (DOOR_TILES).

It also puts the place each stairs lead to (`<Location>W<i>`) on the tile beside them, where FRLG's player walks off
them (build_kanto_frlg.py's `beside_stairs`), and the places mats, warp pads and ladders lead back to on the mat
(`onto_mats`), pad or ladder (`onto_own`). Saffron Gym, a hand-made room, gets its pads here too (`gym_pads`).

`doors()` draws the sheet the doors open from: worlds/_base/tileset/doors.png, a row per door and its three opening
frames across, each 32x64 with a one-tile door in the lower half; doors.json says which row and sound.

    python3 worlds/kanto/master/maps/frlg_warps.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
TS = 32

MATS = {0x62: 'mat_right', 0x63: 'mat_left', 0x64: 'mat_up', 0x65: 'mat_down'}
# The way off each mat.
MAT_STEPS = {'mat_right': (1, 0), 'mat_left': (-1, 0), 'mat_up': (0, -1), 'mat_down': (0, 1)}
# kanto_inside.json's solid black and door mat -> the same pictures in gen3_gyms_inside, which don't block.
WALKABLE = {1: 3681, 209: 4828, 210: 4829, 211: 4830}
LADDER = 0x61  # MB_LADDER
STYLES = {**MATS, 0x67: 'pad', 0x69: 'door', 0x6C: 'stairs_up_right', 0x6D: 'stairs_up_left',
          0x6E: 'stairs_down_right', 0x6F: 'stairs_down_left'}

# gen3_outside tile -> the FRLG door drawn on it.
DOOR_TILES = {
    706: 'sliding_single', 786: 'sliding_single',
    711: 'sliding_double', 3459: 'sliding_double', 3635: 'sliding_double', 3702: 'sliding_double',
    2036: 'oaks_lab', 2852: 'pallet', 1953: 'viridian', 1395: 'silph_co',
    2630: 'cerulean', 3301: 'cerulean', 3250: 'cerulean', 3109: 'lavender',
    3777: 'general', 3955: 'general', 1875: 'general', 2469: 'general',
    2881: 'pewter', 3045: 'pewter', 1462: 'saffron', 3137: 'vermilion', 2225: 'vermilion',
    2560: 'dept_store', 2164: 'safari_zone', 2116: 'fuchsia', 3073: 'fuchsia', 4419: 'cinnabar_lab',
}

# Warps the lookups above miss that the player can walk past, or into from the side: the backs of buildings, the
# gatehouses' ways in and rooms' ways out. Each only takes them when they push on this way.
PUSH = {name: style for style, names in {
    'mat_down': (
        'CeladonMansionF1W5Door', 'CeladonMansionF1W5Door1', 'CeladonMansionF1W5Door2',
        'CeruleanCityHouse1W3Door', 'CeruleanCityHouse2W3Door', 'CeruleanCityHouse2W3Door1',
        'FuchsiaCityHouse2W3Door', 'PokemonLeagueHallOfFameWarp0', 'PokemonLeagueLancesRoomWarp0',
        'PokemonMansionF1Warp0', 'PokemonMansionF1Warp2', 'PowerPlantWarp0', 'PowerPlantWarp2',
        'Route12NorthEntranceF1W0Door', 'Route12NorthEntranceF1W0Door1', 'Route22NorthEntranceW0Door',
        'Route2EastBuildingW3Door', 'Route2EastBuildingW3Door1',
        'Route2ViridianForestNorthEntranceW3Door', 'Route2ViridianForestNorthEntranceW3Door1',
        'Route5SouthEntranceW1Door', 'Route5SouthEntranceW1Door1', 'Route6NorthEntranceW0Door',
        'Route6NorthEntranceW0Door1', 'SSAnneF1CorridorW2Door', 'SSAnneF1CorridorW2Door1',
        'SSAnneF1CorridorW2Door2', 'ViridianForestSouthExit',
    ),
    'mat_right': (
        'PowerPlantW3Door', 'Route11EastEntranceF1W0Door', 'Route15WestEntranceF1W0Door',
        'Route16NorthEntranceF1W0Door', 'Route16NorthEntranceF1W2Door', 'Route18EastEntranceF1W0Door',
        'Route7EastEntranceW0Door', 'Route8WestEntranceW0Door',
    ),
    'mat_left': (
        'Route11EastEntranceF1W2Door', 'Route15WestEntranceF1W2Door', 'Route16NorthEntranceF1W1Door',
        'Route16NorthEntranceF1W3Door', 'Route18EastEntranceF1W1Door', 'Route7EastEntranceW2Door',
        'Route8WestEntranceW2Door',
    ),
    'mat_up': (
        'Route12NorthEntranceF1W2Door', 'Route12NorthEntranceF1Warp1', 'Route22NorthEntranceW1Door',
        'Route2EastBuildingW0Door', 'Route2EastBuildingW0Door1',
        'Route2ViridianForestSouthEntranceW0Door', 'Route2ViridianForestSouthEntranceW0Door1',
        'Route5SouthEntranceW0Door', 'Route5SouthEntranceW0Door1', 'Route5SouthEntranceWarp3',
        'Route6NorthEntranceW2Door', 'Route6NorthEntranceW2Door1', 'Route6NorthEntranceWarp1',
    ),
}.items() for name in names}

# Each door's row in the sheet, and a map whose palettes it is drawn with.
DOORS = {
    'general': 'PalletTown', 'sliding_single': 'PalletTown', 'sliding_double': 'PalletTown', 'pallet': 'PalletTown',
    'oaks_lab': 'PalletTown', 'viridian': 'ViridianCity', 'pewter': 'PewterCity', 'saffron': 'SaffronCity',
    'silph_co': 'SaffronCity', 'cerulean': 'CeruleanCity', 'lavender': 'LavenderTown', 'vermilion': 'VermilionCity',
    'dept_store': 'CeladonCity', 'fuchsia': 'FuchsiaCity', 'safari_zone': 'FuchsiaCity', 'cinnabar_lab': 'CinnabarIsland',
    'dept_store_elevator': 'CeladonCity_DepartmentStore_1F', 'hideout_elevator': 'RocketHideout_B1F',
    'silph_co_elevator': 'SilphCo_1F', 'ss_anne': 'SSAnne_1F_Corridor',
}


def door_graphics(d):
    """FRLG's sDoorGraphics: metatile -> (door, slides, its tiles' palettes)."""
    src = (d.root / 'src/field_door.c').read_text()
    labels = dict(re.findall(r'#define (METATILE_\w+)\s+(0x[0-9A-Fa-f]+)', (d.root / 'include/constants/metatile_labels.h').read_text()))
    files = dict(re.findall(r'(sDoorAnimTiles_\w+)\[\] = INCBIN_U8\("graphics/door_anims/(\w+)\.4bpp"\)', src))
    pals = {n: [int(v) for v in p.split(',') if v.strip()]
            for n, p in re.findall(r'(sDoorAnimPalettes_\w+)\[\] = \{([^}]*)\}', src)}
    return {int(labels[m], 16): (files[t], snd == 'SLIDING', pals[p])
            for m, snd, t, p in re.findall(r'\{(METATILE_\w+),\s*DOOR_SOUND_(\w+),\s*\w+,\s*(\w+),\s*(\w+)\}', src)}


def mat_edge(fm, w):
    """The mat a plain floor warp is the edge of, which does nothing in FRLG: it gets no warp here."""
    if not fm.in_bounds(w['x'], w['y']) or fm.behavior(w['x'], w['y']):
        return None
    return next((MATS[fm.behavior(v['x'], v['y'])] for v in fm.json['warp_events']
                 if v['dest_map'] == w['dest_map'] and abs(v['x'] - w['x']) <= 2 and abs(v['y'] - w['y']) <= 1
                 and fm.in_bounds(v['x'], v['y']) and fm.behavior(v['x'], v['y']) in MATS), None)


def hand_built(master, x, y, B, d):
    """The same for a warp of a room with a name of its own: FRLG's there (frlg_rooms.py), or else one on the bottom row
    of its map is the mat to its door."""
    import frlg_rooms
    where = {o['name']: (int(o['x']) // TS, int(o['y']) // TS) for l in master['layers'] if l['name'] == 'maps' for o in l['objects']}
    for fn, name, (dx, dy) in frlg_rooms.rooms(B):
        fm, at = d.load_map(fn), (x - where[name][0] - dx, y - where[name][1] - dy)
        if fm.in_bounds(*at) and fm.behavior(*at) in STYLES:
            return {'warp-style': STYLES[fm.behavior(*at)]}
    for l in master['layers']:
        for o in l.get('objects', []):
            if o.get('type') == 'location' and int(o['y']) // TS + int(o['height']) // TS - 1 == y and 0 <= x - int(o['x']) // TS < int(o['width']) // TS:
                return {'warp-style': 'mat_down'}
    return {}


def props(d, fm, i):
    """The two properties of FRLG's warp event `i` of a map."""
    w = fm.json['warp_events'][i]
    if not fm.in_bounds(w['x'], w['y']):
        return {}
    style = STYLES.get(fm.behavior(w['x'], w['y']))
    if style != 'door':
        return {'warp-style': style} if style else {}
    door = door_graphics(d).get(fm.metatile(w['x'], w['y']))
    return {'door': door[0], 'warp-style': 'door'} if door and door[0] in DOORS else {}


def door_props(master, x, y):
    """The same for an outdoor tile of a master."""
    start = next(t['firstgid'] for t in master['tilesets'] if pathlib.PurePosixPath(t['source']).stem == 'gen3_outside')
    for l in master['layers']:
        if l['type'] == 'tilelayer':
            door = DOOR_TILES.get((l['data'][y * master['width'] + x] & 0x1fffffff) - start)
            if door:
                return {'door': door, 'warp-style': 'door'}
    return {}


def doors(d, out):
    """Draw doors.png and doors.json."""
    from PIL import Image
    info = {f: (slides, pals) for f, slides, pals in door_graphics(d).values()}
    sheet = Image.new('RGBA', (3 * TS, len(DOORS) * 2 * TS))
    table = {}
    for row, (name, where) in enumerate(DOORS.items()):
        slides, tile_pals = info[name]
        pal = d.load_map(where).pair.pal
        with Image.open(d.root / f'graphics/door_anims/{name}.png') as im:
            h, px = im.height // 3, im.load()
            for f in range(3):
                art = Image.new('RGBA', (16, h))
                for y in range(h):
                    for x in range(16):
                        c = px[x, f * h + y] & 15
                        if c:
                            art.putpixel((x, y), tuple(pal[tile_pals[y // 8 * 2 + x // 8]][c]) + (255,))
                sheet.paste(art.resize((TS, h * 2), 0), (f * TS, (row + 1) * 2 * TS - h * 2))
        table[name] = {'row': row, 'slides': slides}
    sheet.save(out / 'doors.png')
    (out / 'doors.json').write_text(json.dumps(table, indent=2) + '\n')


PEOPLE = ('npc', 'trainer', 'pkmn', 'item')


def stairs(m, B, frlg):
    """Move the arrival places of a master's stairs beside them. A place someone stands on stays as it is."""
    objects = [o for l in m.data['layers'] for o in l.get('objects', [])]
    tile = lambda o: (int(o['x']) // TS, int(o['y']) // TS)
    people = {tile(o) for o in objects if o.get('type') in PEOPLE}
    warps = {o['name']: tile(o) for o in objects if o.get('type') == 'warp'}
    moved = 0
    for o in objects:
        hit = re.fullmatch(r'(\w+)W(\d+)', o['name'])
        fm = hit and o.get('type') == 'warpLocation' and frlg(hit[1])
        at = fm and warps.get(f'{hit[1]}Warp{hit[2]}')
        if not at:
            continue
        events = fm.json['warp_events']
        x, y = events[int(hit[2])]['x'], events[int(hit[2])]['y']
        spot = B.beside_stairs(fm, x, y, {(w['x'], w['y']) for w in events})
        if not spot:
            continue
        to = (at[0] + spot[0] - x, at[1] + spot[1] - y)
        if to in people:
            print('  someone is beside the stairs of', o['name'])
            continue
        if to == tile(o):
            continue
        a, b = m._span(o['id'])
        text = m.text[a:b]
        text = re.sub(r'"x":\d+', f'"x":{to[0] * TS}', re.sub(r'"y":\d+', f'"y":{to[1] * TS}', text))
        text = re.sub(r'("name":"warp-dir",\s*"type":"string",\s*"value":)"\w+"', rf'\1"{spot[2]}"', text)
        m.text = m.text[:a] + text + m.text[b:]
        moved += 1
    return moved


def open_mats(m):
    """Let the player stand on the mats of the inside master's hand-made rooms, as on FRLG's.

    They are drawn with solid tiles over solid black: both become the same pictures' walkable copies.
    """
    layers = {l['name']: l for l in m.data['layers'] if l['type'] == 'tilelayer'}
    width = layers['floor']['width']
    opened = 0
    changed = set()
    for o in (o for l in m.data['layers'] for o in l.get('objects', [])):
        if o.get('type') != 'warp' or not any(p['name'] == 'warp-style' and p['value'] == 'mat_down' for p in o.get('properties', [])):
            continue
        at = int(o['y']) // TS * width + int(o['x']) // TS
        for i in (at - 1, at, at + 1):
            for name in ('floor', 'subground'):
                data = layers[name]['data']
                if data[i] in WALKABLE and layers['subground']['data'][at]:
                    data[i] = WALKABLE[data[i]]
                    changed.add(name)
                    opened += 1
    for name in changed:
        end = m.text.rindex(']', 0, m.text.index(f'"name":"{name}",\n         "opacity"'))
        start = m.text.rindex('"data":[', 0, end) + len('"data":[')
        m.text = m.text[:start] + ', '.join(map(str, layers[name]['data'])) + m.text[end:]
    return opened


def onto_mats(m):
    """Put the places a master's mats lead back to on the mats, in the doorway, where FRLG's player arrives.

    A place goes on its own mat (`<Location>W<i>` on `<Location>Warp<i>`), or else on the one it is right in front of:
    the hand-made and shared rooms' `...Entry`, and FRLG's wide mats, where only the middle has a warp.
    Those of PUSH stay: some of its tiles can't be stood on.
    """
    objects = [o for l in m.data['layers'] for o in l.get('objects', [])]
    tile = lambda o: (int(o['x']) // TS, int(o['y']) // TS)
    style = lambda o: next((p['value'] for p in o.get('properties', []) if p['name'] == 'warp-style'), None)
    mats = [o for o in objects if o.get('type') == 'warp' and style(o) in MAT_STEPS and o['name'] not in PUSH]
    # A mat can be more than a tile: its place may be on any of them.
    covered = {(tile(o)[0] + i, tile(o)[1] + j) for o in mats
               for i in range(int(o['width']) // TS or 1) for j in range(int(o['height']) // TS or 1)}
    by_name = {o['name']: tile(o) for o in mats}
    in_front = {}
    for o in mats:
        (x, y), (dx, dy) = tile(o), MAT_STEPS[style(o)]
        in_front[x - dx, y - dy] = (x, y)
    moved = 0
    for o in objects:
        if o.get('type') != 'warpLocation' or tile(o) in covered:
            continue
        x, y = tile(o)
        to = by_name.get(re.sub(r'W(\d+)$', r'Warp\1', o['name']))
        if not to or abs(to[0] - x) + abs(to[1] - y) > 1:
            to = in_front.get((x, y))
        if not to:
            continue
        a, b = m._span(o['id'])
        text = re.sub(r'"x":\d+', f'"x":{to[0] * TS}', re.sub(r'"y":\d+', f'"y":{to[1] * TS}', m.text[a:b]))
        m.text = m.text[:a] + text + m.text[b:]
        moved += 1
    return moved


def gym_pads(m, d):
    """Saffron Gym's 30 warp pads, each with the place its partner leads to. The room is hand-made on FRLG's floor plan."""
    ox, oy = m.location('SaffronGym')
    for i, w in enumerate(d.load_map('SaffronCity_Gym').json['warp_events']):
        if w['dest_map'] != 'MAP_SAFFRON_CITY_GYM':
            continue
        x, y = ox + w['x'], oy + w['y']
        m.put(f'SaffronGymW{i}', 'warpLocation', x, y, 1, 1, {'warp-dir': 'down'}, gen=False)
        m.put(f'SaffronGymWarp{i}', 'warp', x, y, 1, 1, {
            'warp': 'KantoSaffronGym', 'warp-location': f'SaffronGymW{w["dest_warp_id"]}', 'warp-style': 'pad',
        }, gen=False)


def onto_own(m, ladders):
    """Put the place each warp pad and ladder leads back to (`<Location>W<i>`) on the pad or ladder, where FRLG's player lands.

    It doesn't send them straight back: a warp only takes a player who steps onto its tile (warp.js).
    `ladders` has the names of the ladders' warps. The floors of Navel Rock that share a room (frlg_shared.py) have names
    of their own for its places: those go on the ladder they are next to.
    """
    objects = [o for l in m.data['layers'] for o in l.get('objects', [])]
    tile = lambda o: (int(o['x']) // TS, int(o['y']) // TS)
    own = {re.sub(r'Warp(\d+)$', r'W\1', o['name']): tile(o) for o in objects if o.get('type') == 'warp'
           and (o['name'] in ladders or any(p['name'] == 'warp-style' and p['value'] == 'pad' for p in o.get('properties', [])))}
    rungs = sorted({tile(o) for o in objects if o.get('type') == 'warp' and o['name'] in ladders})
    moved = 0
    for o in objects:
        to = own.get(o['name'])
        if not to and re.match(r'NavelRockPath\d', o['name']):
            x, y = tile(o)
            to = next((t for t in rungs if abs(t[0] - x) + abs(t[1] - y) <= 1), None)
        if o.get('type') != 'warpLocation' or not to or to == tile(o):
            continue
        a, b = m._span(o['id'])
        text = re.sub(r'"x":\d+', f'"x":{to[0] * TS}', re.sub(r'"y":\d+', f'"y":{to[1] * TS}', m.text[a:b]))
        m.text = m.text[:a] + text + m.text[b:]
        moved += 1
    return moved


def power_plant_back(m):
    """Leaving the POWER PLANT by its back door arrives on that door's own tile, as in FRLG, not on the one below."""
    objects = {o['name']: o for l in m.data['layers'] for o in l.get('objects', []) if o['name'].startswith('PowerPlantW3')}
    door, out = objects['PowerPlantW3Door'], objects['PowerPlantW3Out']
    a, b = m._span(out['id'])
    text = re.sub(r'"y":\d+', f'"y":{int(door["y"])}', re.sub(r'"x":\d+', f'"x":{int(door["x"])}', m.text[a:b]))
    m.text = m.text[:a] + text.replace('"value":"down"', '"value":"left"') + m.text[b:]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_puzzles as P

    class ById(P.MasterText):
        """Object names repeat (every hand-made house is `...LastMapWarp`), ids don't."""
        def _span(self, oid):
            i = self.text.index(f'\n                 "id":{oid},\n')
            a = self.text.rindex('\n                {\n', 0, i + 1) + 1
            return a, self.text.index('\n                }', i) + len('\n                }')

    d = F.Decomp(str(B.DEFAULT_DECOMP))
    names, _ = B.select_maps(d)
    loc = {B.loc_name(n): n for n in names}
    gym = P.MasterText(B.INSIDE_MASTER)
    gym_pads(gym, d)
    gym.save()
    for path in (HERE / 'kanto.json', B.INSIDE_MASTER, B.DUNGEON_MASTER):
        m, count, ladders = ById(path), {}, set()
        for l in m.data['layers']:
            for o in l.get('objects', []):
                if o.get('type') != 'warp':
                    continue
                x, y = int(o['x']) // TS, int(o['y']) // TS
                hit = re.fullmatch(r'(\w+)Warp(\d+)', o['name'])
                if path.name == 'kanto.json':
                    p = door_props(m.data, x, y) if o['width'] <= TS else {}
                elif hit and hit[1] in loc:
                    fm, i = d.load_map(loc[hit[1]]), int(hit[2])
                    if mat_edge(fm, fm.json['warp_events'][i]):
                        m.drop(o['id'])
                        count['edge dropped'] = count.get('edge dropped', 0) + 1
                        continue
                    p = props(d, fm, i)
                    at = fm.json['warp_events'][i]
                    if fm.in_bounds(at['x'], at['y']) and fm.behavior(at['x'], at['y']) == LADDER:
                        ladders.add(o['name'])
                else:
                    p = hand_built(m.data, x, y, B, d) if path == B.INSIDE_MASTER else {}
                if not p and o['name'] in PUSH:
                    p = {'warp-style': PUSH[o['name']]}
                if p:
                    m.add_props(o['id'], p)
                    k = p.get('door', p['warp-style'])
                    count[k] = count.get(k, 0) + 1
        if path.name == 'kanto.json':
            power_plant_back(m)
        else:
            count['arrivals moved'] = stairs(m, B, lambda name: loc.get(name) and d.load_map(loc[name]))
            m.data = json.loads(m.text)     # with the styles given above
            if path == B.INSIDE_MASTER:
                count['mat tiles opened'] = open_mats(m)
            count['arrivals on mats'] = onto_mats(m)
            count['arrivals on pads and ladders'] = onto_own(m, ladders)
        print(path.name, 'written' if m.save() else 'unchanged', count)
    doors(d, B.lib.resolve_tileset_json('gen3_outside').parent)


if __name__ == '__main__':
    main()
