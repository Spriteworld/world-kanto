"""
Read maps, tilesets and wild data from the pokefirered decomp.

Used by build_kanto_frlg.py. Only reads the decomp; writes nothing.

Format notes (pokefirered):
  - data/layouts/layouts.json: id, width, height, primary/secondary tileset
    symbols, blockdata_filepath (map.bin: one u16 per block —
    bits 0-9 metatile id, 10-11 collision, 12-15 elevation).
  - A primary tileset owns tiles/metatiles 0-639 and palettes 0-6; the
    secondary owns 640+ and palettes 7-15.
  - metatiles.bin: 8 u16 per metatile (4 bottom-layer tiles, then 4 top):
    bits 0-9 tile, 10 hflip, 11 vflip, 12-15 palette.
  - metatile_attributes.bin: u32 per metatile: behaviour = a & 0x1FF,
    encounter type = a >> 24 & 7, layer type = a >> 29 & 3
    (0 normal, 1 covered, 2 split).
  - Tileset file locations come from the C headers, since several tilesets
    share graphics (SilphCo uses the Condominiums tiles, for instance).
"""

import json
import pathlib
import re
import copy
import struct

from PIL import Image

import frlg_edges

NUM_PRIMARY = 640   # tiles and metatiles in a primary tileset
NUM_PRIMARY_PALS = 7

LAYER_NORMAL, LAYER_COVERED, LAYER_SPLIT = 0, 1, 2

# Metatile behaviours (include/constants/metatile_behaviors.h) that matter here.
MB_TALL_GRASS = 0x02
MB_POND_WATER = 0x10
MB_FAST_WATER = 0x11
MB_DEEP_WATER = 0x12
MB_WATERFALL = 0x13
MB_OCEAN_WATER = 0x15
MB_ICE = 0x23
MB_JUMP_EAST, MB_JUMP_WEST, MB_JUMP_NORTH, MB_JUMP_SOUTH = 0x38, 0x39, 0x3A, 0x3B
MB_EASTWARD_CURRENT, MB_WESTWARD_CURRENT = 0x50, 0x51
MB_NORTHWARD_CURRENT, MB_SOUTHWARD_CURRENT = 0x52, 0x53
MB_SPIN_RIGHT, MB_SPIN_LEFT, MB_SPIN_UP, MB_SPIN_DOWN = 0x54, 0x55, 0x56, 0x57
MB_STOP_SPINNING = 0x58

WATER_BEHAVIORS = {
    MB_POND_WATER, MB_FAST_WATER, MB_DEEP_WATER, MB_OCEAN_WATER,
    MB_EASTWARD_CURRENT, MB_WESTWARD_CURRENT, MB_NORTHWARD_CURRENT, MB_SOUTHWARD_CURRENT,
}
SPIN_BEHAVIORS = {MB_SPIN_RIGHT: 'right', MB_SPIN_LEFT: 'left', MB_SPIN_UP: 'up', MB_SPIN_DOWN: 'down'}
JUMP_BEHAVIORS = {MB_JUMP_EAST: 'right', MB_JUMP_WEST: 'left', MB_JUMP_NORTH: 'up', MB_JUMP_SOUTH: 'down'}


def behavior(attr):
    return attr & 0x1FF


def layer_type(attr):
    return attr >> 29 & 3


def load_pal(path):
    """JASC palette, quantized to 5 bits per channel like the project tilesets."""
    words = path.read_text().split()
    n = int(words[2])
    v = list(map(int, words[3:3 + 3 * n]))
    return [tuple(c & 0xF8 for c in v[i * 3:i * 3 + 3]) for i in range(n)]


class Decomp:
    def __init__(self, root):
        self.root = pathlib.Path(root)
        if not (self.root / 'data/layouts/layouts.json').exists():
            raise FileNotFoundError(f'not a pokefirered decomp: {self.root}')
        self._hdr = None
        self._tilesets = {}
        self._pairs = {}
        self._layouts = None
        self._item_scripts = None

    # ── Tilesets ─────────────────────────────────────────────────────────

    def tileset_paths(self, sym):
        """(tiles dir, palettes dir, metatiles dir) for a gTileset_* symbol."""
        if self._hdr is None:
            d = self.root
            h = (d / 'src/data/tilesets/headers.h').read_text()
            g = ''.join((d / p).read_text() for p in (
                'src/data/tilesets/graphics.h', 'src/data/tilesets/metatiles.h', 'src/graphics.c'))
            inc = {}
            for m in re.finditer(r'(g\w+)\[\]\s*(?:\[\d+\])?\s*=\s*(?:\{\s*)?INCBIN_U\d+\("([^"]+)"', g):
                inc[m.group(1)] = pathlib.PurePosixPath(m.group(2)).parent
            hdr = {}
            for m in re.finditer(r'struct Tileset (g\w+)\s*=\s*\{(.*?)\};', h, re.S):
                hdr[m.group(1)] = dict(re.findall(r'\.(\w+)\s*=\s*(\w+)', m.group(2)))
            self._hdr = (hdr, inc)
        hdr, inc = self._hdr
        f = hdr[sym]
        td, pd, md = inc[f['tiles']], inc[f['palettes']], inc[f['metatiles']]
        if pd.name == 'palettes':
            pd = pd.parent
        return self.root / td, self.root / pd, self.root / md

    def tileset(self, sym):
        if sym not in self._tilesets:
            self._tilesets[sym] = Tileset(*self.tileset_paths(sym))
        return self._tilesets[sym]

    def pair(self, primary, secondary):
        key = (primary, secondary)
        if key not in self._pairs:
            self._pairs[key] = Pair(self.tileset(primary), self.tileset(secondary) if secondary else None)
        return self._pairs[key]

    # ── Maps ─────────────────────────────────────────────────────────────

    def layouts(self):
        if self._layouts is None:
            j = json.loads((self.root / 'data/layouts/layouts.json').read_text())
            self._layouts = {l['id']: l for l in j['layouts'] if 'id' in l}
        return self._layouts

    def map_groups(self):
        return json.loads((self.root / 'data/maps/map_groups.json').read_text())

    def map_json(self, name):
        return json.loads((self.root / f'data/maps/{name}/map.json').read_text())

    def load_map(self, name):
        """FrlgMap for a data/maps/<name> folder."""
        mj = self.map_json(name)
        lay = self.layouts()[mj['layout']]
        raw = (self.root / lay['blockdata_filepath']).read_bytes()
        w, h = lay['width'], lay['height']
        blocks = [struct.unpack_from('<H', raw, i * 2)[0] for i in range(w * h)]
        return FrlgMap(name, mj, lay, w, h, blocks, self.pair(lay['primary_tileset'], lay['secondary_tileset']))

    def border_blocks(self, fm):
        """The map's border metatile ids (row-major, border_width wide)."""
        lay = fm.layout
        raw = (self.root / lay['border_filepath']).read_bytes()
        return [struct.unpack_from('<H', raw, i * 2)[0] & 0x3FF
                for i in range(lay['border_width'] * lay['border_height'])]

    def border_is_black(self, fm):
        """True if the border draws as solid black (building interiors,
        dark rooms), i.e. the same as the void around a map."""
        for m in set(self.border_blocks(fm)):
            img = fm.pair.render(m, (0, 1), backdrop=True).convert('RGB')
            if any(c > 0x10 for px in img.getdata() for c in px):
                return False
        return True

    def padded(self, fm, px, py):
        """Copy of `fm` with `px`/`py` blocks of its border around it, as the
        game draws outside the map (GetBorderBlockAt: the border pattern is
        anchored on the map's top-left, and border blocks always collide).
        The Safari Zone's areas go on past their edges instead (frlg_edges.py).
        Event coordinates in the copy's json are shifted to match."""
        if not px and not py:
            return fm
        lay = fm.layout
        bw, bh = lay['border_width'], lay['border_height']
        border = [b | 0xC00 for b in self.border_blocks(fm)]
        outside = frlg_edges.outside(fm) if fm.name in frlg_edges.CONTINUED else None
        w, h = fm.w + 2 * px, fm.h + 2 * py
        blocks = []
        for y in range(-py, fm.h + py):
            for x in range(-px, fm.w + px):
                blocks.append(fm.block(x, y) if fm.in_bounds(x, y) else outside(x, y) if outside else border[x % bw + (y % bh) * bw])
        mj = copy.deepcopy(fm.json)
        for key in ('warp_events', 'object_events', 'bg_events', 'coord_events'):
            for e in mj.get(key) or []:
                e['x'] += px
                e['y'] += py
        pm = FrlgMap(fm.name, mj, lay, w, h, blocks, fm.pair)
        pm.pad = (px, py)
        return pm

    # ── Wild data, item scripts ─────────────────────────────────────────

    def wild_encounters(self, suffix='_FireRed'):
        """{MAP_CONST: encounter entry} for the given game version."""
        j = json.loads((self.root / 'src/data/wild_encounters.json').read_text())
        out = {}
        for group in j['wild_encounter_groups']:
            if not group.get('for_maps'):
                continue
            for e in group['encounters']:
                if e.get('base_label', '').endswith(suffix):
                    out[e['map']] = e
        return out

    def wild_rates(self):
        """{field type: [slot rates]} from wild_encounters.json."""
        j = json.loads((self.root / 'src/data/wild_encounters.json').read_text())
        for group in j['wild_encounter_groups']:
            if group.get('for_maps'):
                return {f['type']: (f['encounter_rates'], f.get('groups')) for f in group['fields']}
        return {}

    def item_ball_item(self, script):
        """ITEM_* given by an item-ball script label, or None."""
        if self._item_scripts is None:
            self._item_scripts = {}
            txt = ''
            for p in [self.root / 'data/scripts/item_ball_scripts.inc',
                      *sorted((self.root / 'data/maps').glob('*/scripts.inc'))]:
                txt += p.read_text() + '\n'
            for m in re.finditer(r'^(\w+)::\s*\n\s*finditem\s+(ITEM_\w+)', txt, re.M):
                self._item_scripts[m.group(1)] = m.group(2)
        return self._item_scripts.get(script)


class Tileset:
    def __init__(self, tiles_dir, pal_dir, meta_dir):
        im = Image.open(tiles_dir / 'tiles.png')
        if im.mode != 'P':
            raise ValueError(f'{tiles_dir}/tiles.png is not indexed')
        self.w8 = im.width // 8
        self.ntiles = self.w8 * (im.height // 8)
        self.px = im.load()
        mb = (meta_dir / 'metatiles.bin').read_bytes()
        self.metatiles = [struct.unpack_from('<8H', mb, i * 16) for i in range(len(mb) // 16)]
        ab = (meta_dir / 'metatile_attributes.bin').read_bytes()
        self.attrs = [struct.unpack_from('<I', ab, i * 4)[0] for i in range(len(ab) // 4)]
        self.pals = [load_pal(pal_dir / 'palettes' / f'{i:02d}.pal') for i in range(16)]

    def tile_pixels(self, t):
        if t >= self.ntiles:
            return [[0] * 8 for _ in range(8)]
        tx, ty = (t % self.w8) * 8, (t // self.w8) * 8
        return [[self.px[tx + x, ty + y] & 15 for x in range(8)] for y in range(8)]


class Pair:
    """A primary + secondary tileset, as one map sees them."""

    def __init__(self, prim, sec):
        self.p, self.s = prim, sec
        self.pal = [prim.pals[i] if i < NUM_PRIMARY_PALS or sec is None else sec.pals[i] for i in range(16)]
        self._tiles = {}
        self._renders = {}

    def meta(self, m):
        """(8 tile entries, attribute word) for metatile id m."""
        if m < NUM_PRIMARY:
            return self.p.metatiles[m], self.p.attrs[m]
        i = m - NUM_PRIMARY
        if self.s is None or i >= len(self.s.metatiles):
            return (0,) * 8, 0
        return self.s.metatiles[i], self.s.attrs[i]

    def attr(self, m):
        return self.meta(m)[1]

    def _tile(self, t):
        if t not in self._tiles:
            self._tiles[t] = self.p.tile_pixels(t) if t < NUM_PRIMARY else (
                self.s.tile_pixels(t - NUM_PRIMARY) if self.s else [[0] * 8 for _ in range(8)])
        return self._tiles[t]

    def render(self, m, layers=(0, 1), backdrop=False):
        """16x16 RGBA image of metatile m. layers: 0 = bottom, 1 = top.
        backdrop fills colour-0 pixels with palette 0 colour 0, as the GBA
        shows them on the bottom layer."""
        key = (m, tuple(layers), backdrop)
        if key in self._renders:
            return self._renders[key]
        bg = self.pal[0][0] + (255,) if backdrop else (0, 0, 0, 0)
        out = Image.new('RGBA', (16, 16), bg)
        o = out.load()
        ents, _ = self.meta(m)
        for layer in layers:
            for q in range(4):
                e = ents[layer * 4 + q]
                t, hf, vf, pal = e & 0x3FF, e >> 10 & 1, e >> 11 & 1, self.pal[e >> 12]
                pix = self._tile(t)
                ox, oy = (q % 2) * 8, (q // 2) * 8
                for y in range(8):
                    row = pix[7 - y if vf else y]
                    for x in range(8):
                        c = row[7 - x if hf else x]
                        if c:
                            o[ox + x, oy + y] = pal[c] + (255,)
        self._renders[key] = out
        return out

    def is_empty(self, m, layer):
        return self.render(m, (layer,)).getbbox() is None


class FrlgMap:
    def __init__(self, name, mj, layout, w, h, blocks, pair):
        self.name, self.json, self.layout = name, mj, layout
        self.w, self.h, self.blocks, self.pair = w, h, blocks, pair
        self.const = mj['id']
        self.pad = (0, 0)

    def block(self, x, y):
        return self.blocks[y * self.w + x]

    def metatile(self, x, y):
        return self.block(x, y) & 0x3FF

    def collision(self, x, y):
        return self.block(x, y) >> 10 & 3

    def elevation(self, x, y):
        return self.block(x, y) >> 12 & 0xF

    def attr(self, x, y):
        return self.pair.attr(self.metatile(x, y))

    def behavior(self, x, y):
        return behavior(self.attr(x, y))

    def in_bounds(self, x, y):
        return 0 <= x < self.w and 0 <= y < self.h

    def walkable(self, x, y):
        if not self.in_bounds(x, y) or self.collision(x, y):
            return False
        b = self.behavior(x, y)
        return b not in WATER_BEHAVIORS and b != MB_WATERFALL
