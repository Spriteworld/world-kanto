#!/usr/bin/env python3
"""How the player goes through each warp: FireRed's doors, stairs and warp pads.

Gives the masters' `warp` objects two properties the game animates (character's src/utilities/warpStyles.js):

- `warp-style`: `door`, `stairs_up_right`, `stairs_up_left`, `stairs_down_right`, `stairs_down_left` or `pad`,
  from the metatile behaviour under FRLG's warp event (MB_WARP_DOOR 0x69, MB_*_STAIR_WARP 0x6C-0x6F,
  MB_REGULAR_WARP 0x67). A warp without one just fades (mats, ladders, cave mouths).
- `door`: which of FRLG's door animations opens there (sDoorGraphics, field_door.c).

The build places `<Location>Warp<i>` on FRLG's warp event i, so those are looked up by it. The outdoor master is
drawn with its own tileset, so its doors go by the tile they are on (DOOR_TILES).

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

STYLES = {0x67: 'pad', 0x69: 'door', 0x6C: 'stairs_up_right', 0x6D: 'stairs_up_left',
          0x6E: 'stairs_down_right', 0x6F: 'stairs_down_left'}

# Hand-built rooms: object id in kanto_inside.json is looked up by its tile there.
HAND_BUILT = {(9, 14): 'stairs_down_left', (11, 3): 'stairs_up_right'}   # the player's house, 2F and 1F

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
    for path in (HERE / 'kanto.json', B.INSIDE_MASTER, B.DUNGEON_MASTER):
        m, count = ById(path), {}
        for l in m.data['layers']:
            for o in l.get('objects', []):
                if o.get('type') != 'warp':
                    continue
                x, y = int(o['x']) // TS, int(o['y']) // TS
                hit = re.fullmatch(r'(\w+)Warp(\d+)', o['name'])
                if path.name == 'kanto.json':
                    p = door_props(m.data, x, y) if o['width'] <= TS else {}
                elif hit and hit[1] in loc:
                    p = props(d, d.load_map(loc[hit[1]]), int(hit[2]))
                else:
                    p = {'warp-style': HAND_BUILT[x, y]} if path == B.INSIDE_MASTER and (x, y) in HAND_BUILT else {}
                if p:
                    m.add_props(o['id'], p)
                    k = p.get('door', p['warp-style'])
                    count[k] = count.get(k, 0) + 1
        print(path.name, 'written' if m.save() else 'unchanged', count)
    doors(d, B.lib.resolve_tileset_json('gen3_outside').parent)


if __name__ == '__main__':
    main()
