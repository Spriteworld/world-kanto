#!/usr/bin/env python3
"""
Add the FRLG Kanto interiors and dungeons to kanto_inside.json and
kanto_dungeons.json, generated from the pokefirered decomp.

See docs/kanto-interiors-from-frlg.md.

  python build_kanto_frlg.py [--decomp PATH] [--dry-run]

Every generated object, location and tile region is marked `frlg-gen`, so a
rerun replaces only what this script made. Remove `frlg-gen` from a location
to keep the script's hands off it. A HOSTED map is generated inside a
hand-made location instead: see HOSTED.
"""

import argparse
import collections
import json
import os
import pathlib
import re
import shutil
import sys

from PIL import Image

# The modules below import this one for its paths: they get the copy that runs, not a second one whose CHAR_ROOT is
# where the world's link leads (python puts a script's real folder on sys.path).
sys.modules.setdefault('build_kanto_frlg', sys.modules[__name__])

import frlg_aides as A
import frlg_cerulean
import frlg_tutors
import frlg_hms as H
import frlg_trades as T
import frlg_gifts as Q
import frlg_cycling as Y
import frlg_gamecorner as G
import frlg_ghosts as X
import frlg_museum as M
import frlg_nugget as N
import frlg_daycare as C
import frlg_decomp as F
import frlg_doubles as D
import frlg_events as E
import frlg_league
import frlg_puzzles as P
import frlg_rematches as R
import frlg_safari as Z
import frlg_running_shoes as U
import frlg_saffron as S
import frlg_script
import frlg_sevii as V
import frlg_sevii_story as I
import frlg_warps as W

# The shared map pipeline lives in worlds/_mapbuild (see worlds/_mapbuild/update_maps.py). Paths
# keep their symlinks, as lib.py's do: a world checked out as a link into the character
# repo's worlds/ finds _mapbuild there, not next to the world's real folder.
HERE = pathlib.Path(os.path.abspath(__file__)).parent
sys.path.insert(0, str(HERE.parents[2]))
try:
    from _mapbuild import lib, tiled_json, zones  # noqa: E402
except ModuleNotFoundError:
    sys.exit(f'no _mapbuild next to {HERE.parents[2]}: run this from the character repo, '
             'as python3 worlds/kanto/master/maps/build_kanto_frlg.py')
lib.configure('kanto')

CHAR_ROOT = HERE.parents[3]
DEFAULT_DECOMP = CHAR_ROOT.parent / 'data' / 'decomps' / 'pokefirered'
EXTRA_NAME = 'frlg_extra'
EXTRA_JSON = lib.SHARED_TILESET_DIR / f'{EXTRA_NAME}.json'
EXTRA_PNG = lib.SHARED_TILESET_DIR / f'{EXTRA_NAME}.png'
TS = 32
GEN = 'frlg-gen'
# The stage that builds each master keeps its compiled tile numbers keyed by the master's gids.
GID_MAPS = {'inside': HERE / 'inside_gid_map.json', 'dungeons': HERE / 'dungeon_gid_map.json'}
GID_FLAGS = 0xF0000000   # Tiled's flip / rotate bits on a gid

INSIDE_MASTER = HERE / 'kanto_inside.json'
DUNGEON_MASTER = HERE / 'kanto_dungeons.json'
OUTDOOR_MASTER = HERE / 'kanto.json'

# Width the generated area is packed into, per master (tiles).
PACK_WIDTH = {'inside': 160, 'dungeons': 300}

# Border padding (tiles each side, x/y) per master. The camera isn't clamped
# to the map, so a dungeon needs its FRLG border drawn far enough out to fill
# the widest FOV: 2560x1440 at zoom 2 shows 40x22.5 tiles (see
# src/utilities/fovZoom.js). Maps whose border is solid black (SS Anne and
# Silph Co. rooms, every interior) get none: black is what the void shows.
PAD = {'inside': (20, 12), 'dungeons': (20, 12)}

# Map groups that hold no Kanto interiors/dungeons (the Sevii maps that are built: frlg_sevii.MAPS).
SKIP_GROUP_RE = re.compile(r'Island|Link|SpecialArea|TownsAndRoutes')

# FRLG maps that already exist (hand-built) in the masters, or that are not Kanto.
SKIP_MAPS = {
    'PalletTown_PlayersHouse_1F', 'PalletTown_PlayersHouse_2F', 'PalletTown_RivalsHouse',
    'PalletTown_ProfessorOaksLab', 'ViridianCity_House', 'ViridianForest',
    'SSAnne_Exterior',
}
SKIP_MAP_RE = re.compile(r'_PokemonCenter_[12]F$|_Mart$|_Gym$|^MtEmber|^ThreeIsland|^FourIsland|'
                         r'^FiveIsland|^SixIsland|^SevenIsland|^OneIsland|^TwoIsland')
# Indigo Plateau's PC 1F holds the League entrance, so it's not the generic PC.
KEEP_MAPS = {'IndigoPlateau_PokemonCenter_1F'}

# Warps from generated maps into hand-built ones: dest map const →
# (scene key, {dest warp id: warpLocation name}). A dest id missing here
# gets a warp with no target (a no-op in the engine) and is reported, to be
# wired by hand.
EXISTING_DEST = {
    # FRLG forest warps 0, 1, 4 are the south exit, 2, 3, 5 the north exit.
    'MAP_VIRIDIAN_FOREST': ('KantoViridianForest', {'0': 'SouthEntry', '1': 'SouthEntry', '4': 'SouthEntry',
                                                    '2': 'ViridianForestNorthEntry', '3': 'ViridianForestNorthEntry',
                                                    '5': 'ViridianForestNorthEntry'}),
}

# FRLG maps generated inside a hand-made location, which keeps scenery of its
# own around them: FRLG map → (master, location, offset of FRLG (0, 0) from the
# location's top-left). The FRLG rectangle is cleared and regenerated (tiles,
# warps, items, events) as for any generated map, and the generated
# map-settings are merged into the location's; the location itself, and the
# hand-made tiles and objects around the rectangle, are left alone. Hand-made
# trainers inside it are kept, as on any generated map (they claim their FRLG
# trainer by name). Mt. Moon 1F: the pool alcove with a Clefairy to the west
# and the Zubat chamber (and its trigger) to the east.
HOSTED = {
    'MtMoon_1F': ('dungeons', 'MtMoonF1', (10, 9)),
}

# FRLG maps that have no master equivalent, replaced by an outdoor door:
# dest map const → (outdoor FRLG map, warp id there). The SS Anne's deck
# exterior is not in the master, so leaving the ship lands on Vermilion's dock.
ALIAS_DEST = {
    'MAP_SSANNE_EXTERIOR': ('VermilionCity', 1),
}

DIRS = {'up': (0, -1), 'down': (0, 1), 'left': (-1, 0), 'right': (1, 0)}
OPP = {'up': 'down', 'down': 'up', 'left': 'right', 'right': 'left'}

# One-way ledge props, the same as gen3_outside's ledge tiles (341/342/343).
LEDGE_PROPS = {
    'down':  {'ge_collide_down': True, 'ge_collide_left': True, 'ge_collide_right': True, 'sw_jump': True},
    'up':    {'ge_collide_up': True, 'ge_collide_left': True, 'ge_collide_right': True, 'sw_jump': True},
    'left':  {'ge_collide_down': True, 'ge_collide_up': True, 'ge_collide_left': True, 'sw_jump': True},
    'right': {'ge_collide_down': True, 'ge_collide_up': True, 'ge_collide_right': True, 'sw_jump': True},
}
WATER_PROPS = {'ge_collide': True, 'sw_water': True}

# ── Names ──────────────────────────────────────────────────────────────────

def loc_name(frlg_name):
    """PokemonTower_1F → PokemonTowerF1, RocketHideout_B1F → RocketHideoutBF1."""
    if frlg_name in V.NAMES:
        return V.NAMES[frlg_name]
    parts = []
    # The decomp's name for it; its own signs, and so the players, call it CELADON MANSION.
    for p in frlg_name.replace('CeladonCity_Condominiums', 'CeladonMansion').split('_'):
        m = re.fullmatch(r'(B?)(\d+)F', p)
        parts.append(f'{m.group(1)}F{m.group(2)}' if m else p[:1].upper() + p[1:])
    return ''.join(parts)


def camel(const):
    return ''.join(w.capitalize() for w in const.split('_'))


# ── Tiled property helpers ─────────────────────────────────────────────────

def tprop(name, value):
    if name == 'only_if':
        return {'name': name, 'propertytype': 'only-if', 'type': 'class', 'value': value}
    t = ('bool' if isinstance(value, bool) else 'int' if isinstance(value, int)
         else 'list' if isinstance(value, list) else 'string')
    return {'name': name, 'type': t, 'value': value}


def props_of(obj):
    return {p['name']: p.get('value') for p in obj.get('properties', [])}


def is_gen(obj):
    return bool(props_of(obj).get(GEN))


# Written on the tiles by scripts of their own, and no part of what tells one tile from another.
TAGS = ('sw_sand', 'sw_read')


def rel_props(props):
    """The tile properties that decide behaviour, with false/empty dropped. Sand only decides looks (frlg_steps.py)
    and `sw_read` what A says (frlg_reads.py)."""
    return {k: v for k, v in props.items()
            if (k.startswith('ge_collide') or k.startswith('sw_')) and k not in TAGS and v not in (False, None, '')}


# ── Tile catalogue (image → gids) ──────────────────────────────────────────

def norm(img):
    """32px RGBA bytes with fully transparent pixels zeroed."""
    return zero_clear(img).tobytes()


def zero_clear(img):
    """Copy of img with fully transparent pixels set to (0, 0, 0, 0)."""
    img = img.convert('RGBA')
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    out.paste(img, mask=img.getchannel('A').point(lambda a: 255 if a else 0))
    return out


def key16(img16):
    return norm(img16.resize((TS, TS), Image.NEAREST))


EMPTY_KEY = bytes(TS * TS * 4)


def tileset_tiles(ts_json, png_path):
    """[(tile id, image key, rel props)] for every tile of a tileset."""
    props = {t['id']: {p['name']: p.get('value') for p in t.get('properties', [])}
             for t in ts_json.get('tiles', [])}
    im = zero_clear(Image.open(png_path))
    cols = ts_json['columns']
    out = []
    for tid in range(ts_json['tilecount']):
        x, y = (tid % cols) * TS, (tid // cols) * TS
        if x + TS > im.width or y + TS > im.height:
            continue
        out.append((tid, im.crop((x, y, x + TS, y + TS)).tobytes(), rel_props(props.get(tid, {}))))
    return out


class ExtraTileset:
    """frlg_extra: append-only tiles keyed by (image, props)."""

    def __init__(self):
        self.tiles = []        # [(key bytes, rel props)]
        self.index = {}
        self.animation = {}    # tile id → Tiled animation frames (frlg_water.py)
        self.tags = {}         # tile id → its properties that rel_props leaves out (sw_read, sw_sand)
        if EXTRA_JSON.exists():
            j = json.loads(EXTRA_JSON.read_text())
            for tid, k, p in tileset_tiles(j, EXTRA_PNG):
                self._put(k, p)
            self.animation = {t['id']: t['animation'] for t in j['tiles'] if t.get('animation')}
            self.tags = {t['id']: [p for p in t.get('properties', []) if p['name'] in TAGS] for t in j['tiles']}
        self.added = 0

    def _put(self, k, p):
        self.index.setdefault((k, json.dumps(p, sort_keys=True)), len(self.tiles))
        self.tiles.append((k, p))

    def get(self, k, p):
        i = self.index.get((k, json.dumps(p, sort_keys=True)))
        if i is None:
            self._put(k, p)
            self.added += 1
            i = len(self.tiles) - 1
        return i

    def save(self):
        n = max(len(self.tiles), 1)
        cols = 8
        rows = (n + cols - 1) // cols
        im = Image.new('RGBA', (cols * TS, rows * TS), (0, 0, 0, 0))
        tiles_json = []
        for i, (k, p) in enumerate(self.tiles):
            x, y = (i % cols) * TS, (i // cols) * TS
            im.paste(Image.frombytes('RGBA', (TS, TS), k), (x, y))
            props = [tprop(name, p[name]) for name in sorted(p)]
            if 'ge_collide' not in p:
                props.insert(0, tprop('ge_collide', False))
            tiles_json.append({'id': i, 'properties': props + self.tags.get(i, [])})
            if i in self.animation:
                tiles_json[-1]['animation'] = self.animation[i]
        im.save(EXTRA_PNG)
        j = {
            'columns': cols, 'image': EXTRA_PNG.name, 'imageheight': rows * TS, 'imagewidth': cols * TS,
            'margin': 0, 'name': EXTRA_NAME, 'spacing': 0, 'tilecount': len(self.tiles),
            'tiledversion': '1.12.1', 'tileheight': TS, 'tilewidth': TS, 'type': 'tileset',
            'version': '1.11', 'tiles': tiles_json,
        }
        EXTRA_JSON.write_text(json.dumps(j, indent=1) + '\n')


class Catalogue:
    """Image lookup over one master's tilesets, falling back to frlg_extra."""

    def __init__(self, master, extra):
        self.extra = extra
        self.index = collections.defaultdict(list)   # key → [(gid, rel props)]
        self.extra_firstgid = None
        last = 1
        for ts in master['tilesets']:
            name = pathlib.PurePosixPath(ts['source']).stem
            if name == EXTRA_NAME:
                self.extra_firstgid = ts['firstgid']
                continue
            path = lib.resolve_tileset_json(name)
            j = json.loads(path.read_text())
            png = path.parent / j['image']
            for tid, k, p in tileset_tiles(j, png):
                self.index[k].append((ts['firstgid'] + tid, p))
            last = max(last, ts['firstgid'] + j['tilecount'])
        if self.extra_firstgid is None:
            self.extra_firstgid = last
            rel = pathlib.PurePosixPath('../../../_base/tileset') / f'{EXTRA_NAME}.json'
            master['tilesets'].append({'firstgid': last, 'source': str(rel)})
        elif any(ts['firstgid'] > self.extra_firstgid for ts in master['tilesets']):
            sys.exit(f'{EXTRA_NAME} must be the last tileset in the master')
        self.stats = collections.Counter()

    def find(self, k, ok):
        for gid, p in self.index.get(k, ()):
            if ok(p):
                return gid
        return None

    def get(self, k, want, ok):
        gid = self.find(k, ok)
        if gid is not None:
            self.stats['reused'] += 1
            return gid
        self.stats['extra'] += 1
        return self.extra_firstgid + self.extra.get(k, want)


def move_extra_last(master):
    """Renumber `master` so frlg_extra is its last tileset, free to grow at its end.

    Tiled gives a tileset the gids from its firstgid up to the next tileset's, so a tileset
    after frlg_extra caps it. The ones after it move down into its place, it moves to the end,
    and every gid in the master follows its tile. Returns the old → new gid function, or None
    when frlg_extra is already last (or not used).
    """
    ts = sorted(master['tilesets'], key=lambda t: t['firstgid'])
    stem = lambda t: pathlib.PurePosixPath(t['source']).stem
    at = next((i for i, t in enumerate(ts) if stem(t) == EXTRA_NAME), None)
    if at is None or at == len(ts) - 1:
        return None

    def span(i):
        if i + 1 < len(ts):
            return ts[i + 1]['firstgid'] - ts[i]['firstgid']
        return json.loads(lib.resolve_tileset_json(stem(ts[i])).read_text())['tilecount']

    old_first = [t['firstgid'] for t in ts]
    new_first = [0] * len(ts)
    gid = ts[0]['firstgid']
    for i in [i for i in range(len(ts)) if i != at] + [at]:
        new_first[i] = gid
        gid += span(i)

    def remap(g):
        flags, g = g & GID_FLAGS, g & ~GID_FLAGS
        if not g:
            return flags | g
        i = max(i for i, f in enumerate(old_first) if f <= g)
        if i != at and g - old_first[i] >= span(i):
            sys.exit(f'gid {g} is past the end of {stem(ts[i])}')
        return flags | (g - old_first[i] + new_first[i])

    for l in master['layers']:
        if l['type'] == 'tilelayer':
            l['data'] = [remap(g) for g in l['data']]
        elif l['type'] == 'objectgroup':
            for o in l['objects']:
                if o.get('gid'):
                    o['gid'] = remap(o['gid'])
    for t, f in zip(ts, new_first):
        t['firstgid'] = f
    master['tilesets'].sort(key=lambda t: t['firstgid'])
    return remap


def remap_gid_map(path, remap):
    """The stage's saved gid map, with its master gids renumbered (its compiled numbers kept)."""
    if not path.exists():
        return None
    old = json.loads(path.read_text())
    return {'src_to_map_gid': {str(remap(int(k))): v for k, v in old.get('src_to_map_gid', {}).items()},
            'map_gid_to_src': {k: remap(int(v)) for k, v in old.get('map_gid_to_src', {}).items()}}


def ok_floor(want):
    return lambda p: p == want


def ok_water(p):
    return p.get('sw_water') and not (set(p) - {'ge_collide', 'sw_water', 'sw_smooth_water'})


def ok_sub(collides):
    return lambda p: p == {} or (collides and p == {'ge_collide': True})


def ok_top(p):
    return not any(k.startswith('sw_') for k in p)


# ── Per-map tile conversion ────────────────────────────────────────────────

def floor_props(fm, x, y):
    beh = fm.behavior(x, y)
    want = {}
    if beh in F.JUMP_BEHAVIORS:
        return dict(LEDGE_PROPS[F.JUMP_BEHAVIORS[beh]])
    if fm.collision(x, y) or beh == F.MB_WATERFALL:
        return {'ge_collide': True}
    if beh in F.SPIN_BEHAVIORS:
        want['sw_spin'] = F.SPIN_BEHAVIORS[beh]
    elif beh == F.MB_STOP_SPINNING:
        want['sw_stop'] = True
    # The Hall of Fame's floor is ice in FRLG for its shine alone; nobody slides on it.
    elif beh == F.MB_ICE and fm.name != 'PokemonLeague_HallOfFame':
        want['sw_slide'] = True
    # Elevation steps: FRLG blocks moving between two different real levels.
    e = fm.elevation(x, y)
    if e not in (0, 15):
        for d, (dx, dy) in DIRS.items():
            nx, ny = x + dx, y + dy
            if fm.walkable(nx, ny):
                en = fm.elevation(nx, ny)
                if en not in (0, 15, e):
                    want[f'ge_collide_{d}'] = True
    return want


def convert_tiles(fm, cat):
    """{layer: [gid] * w*h} for one FRLG map."""
    w, h, pair = fm.w, fm.h, fm.pair
    out = {name: [0] * (w * h) for name in ('floor', 'water', 'subground', 'top')}
    for y in range(h):
        for x in range(w):
            i = y * w + x
            m = fm.metatile(x, y)
            attr = pair.attr(m)
            lt = F.layer_type(attr)
            beh = F.behavior(attr)
            top_empty = pair.is_empty(m, 1)
            collides = bool(fm.collision(x, y))
            if beh in F.WATER_BEHAVIORS:
                layers = (0, 1) if lt == F.LAYER_COVERED else (0,)
                k = key16(pair.render(m, layers, backdrop=True))
                out['water'][i] = cat.get(k, WATER_PROPS, ok_water)
                if lt != F.LAYER_COVERED and not top_empty:
                    out['top'][i] = cat.get(key16(pair.render(m, (1,))), {}, ok_top)
                continue
            want = floor_props(fm, x, y)
            ok = ok_floor(want)
            if lt == F.LAYER_COVERED and not top_empty:
                both = [key16(pair.render(m, (0, 1), backdrop=b)) for b in (False, True)]
                gid = next((g for g in (cat.find(k, ok) for k in both) if g is not None), None)
                if gid is None:
                    bot = [key16(pair.render(m, (0,), backdrop=b)) for b in (False, True)]
                    gb = next((g for g in (cat.find(k, ok) for k in bot) if g is not None), None)
                    gt = cat.find(key16(pair.render(m, (1,))), ok_sub(collides))
                    if gb is not None and gt is not None:
                        out['floor'][i], out['subground'][i] = gb, gt
                        cat.stats['reused'] += 2
                        continue
                    gid = cat.get(both[1], want, ok)
                else:
                    cat.stats['reused'] += 1
                out['floor'][i] = gid
                continue
            bot = [key16(pair.render(m, (0,), backdrop=b)) for b in (False, True)]
            gid = next((g for g in (cat.find(k, ok) for k in bot) if g is not None), None)
            if gid is None:
                gid = cat.get(bot[1], want, ok)
            else:
                cat.stats['reused'] += 1
            # A waterfall is water with a wall's props: a surfer goes up it (the frlg_puzzles.py `waterfall` object).
            out['water' if beh == F.MB_WATERFALL else 'floor'][i] = gid
            if not top_empty:
                out['top'][i] = cat.get(key16(pair.render(m, (1,))), {}, ok_top)
    return out


# ── Warps and arrival tiles ────────────────────────────────────────────────

# Stairs' metatile behaviours (MB_*_STAIR_WARP) -> the side the player walks off them to, as in FRLG.
STAIRS_OFF = {0x6C: 'left', 0x6D: 'right', 0x6E: 'left', 0x6F: 'right'}


def beside_stairs(fm, wx, wy, warp_tiles):
    """(x, y, facing) of the tile beside the stairs at a warp, or None: no stairs, or something is in the way."""
    side = STAIRS_OFF.get(fm.behavior(wx, wy)) if fm.in_bounds(wx, wy) else None
    if not side:
        return None
    x, y = wx + DIRS[side][0], wy + DIRS[side][1]
    return (x, y, side) if fm.walkable(x, y) and (x, y) not in warp_tiles else None


def arrival(fm, wx, wy, warp_tiles):
    """(x, y, facing) of the tile a player lands on when arriving by warp
    (wx, wy): the one beside its stairs, or a walkable non-warp neighbour,
    preferring the side facing away from a wall."""
    beside = beside_stairs(fm, wx, wy, warp_tiles)
    if beside:
        return beside
    best = None
    for rank, d in enumerate(('down', 'up', 'right', 'left')):
        dx, dy = DIRS[d]
        nx, ny = wx + dx, wy + dy
        if not fm.walkable(nx, ny) or (nx, ny) in warp_tiles:
            continue
        back = (wx - dx, wy - dy)
        score = (0 if not fm.walkable(*back) else 1, rank)
        if best is None or score < best[0]:
            best = (score, (nx, ny, d))
    if best:
        return best[1]
    # Nothing adjacent: nearest walkable non-warp tile.
    seen, q = {(wx, wy)}, collections.deque([(wx, wy)])
    while q:
        cx, cy = q.popleft()
        for d, (dx, dy) in DIRS.items():
            n = (cx + dx, cy + dy)
            if n in seen or not fm.in_bounds(*n):
                continue
            seen.add(n)
            if fm.walkable(*n) and n not in warp_tiles:
                return n[0], n[1], 'down'
            q.append(n)
    return wx, wy, 'down'


# The VS screen's banner: the Elite Four's as in FRLG, the Gym Leaders' nearest their type of the same five.
VS_BANNER = {'MISTY': 'navy', 'ERIKA': 'green', 'KOGA': 'purple', 'SABRINA': 'pink', 'GIOVANNI': 'green',
             'LORELEI': 'purple', 'BRUNO': 'green', 'AGATHA': 'pink', 'LANCE': 'navy'}


def obj(oid, name, otype, x, y, props, w=1, h=1):
    return {
        'id': oid, 'name': name, 'type': otype, 'x': x * TS, 'y': y * TS,
        'width': w * TS, 'height': h * TS, 'rotation': 0, 'visible': True,
        'properties': [tprop(k, v) for k, v in props.items()] + [tprop(GEN, True)],
    }


# ── Encounters ─────────────────────────────────────────────────────────────

def enc_list(mons, rates):
    merged = {}
    for mon, rate in zip(mons, rates):
        sp = mon['species'][len('SPECIES_'):].lower()
        e = merged.setdefault(sp, {'level-range-max': 0, 'level-range-min': 999, 'rarity': 0, 'species': sp})
        e['rarity'] += rate
        e['level-range-min'] = min(e['level-range-min'], mon['min_level'])
        e['level-range-max'] = max(e['level-range-max'], mon['max_level'])
    return [{'propertytype': 'encounter-pokemon', 'type': 'class', 'value': v} for v in merged.values()]


def encounter_table(entry, rates, land_slot):
    t = {'name': entry['map'][len('MAP_'):]}
    if 'land_mons' in entry:
        t[land_slot] = enc_list(entry['land_mons']['mons'], rates['land_mons'][0])
    if 'water_mons' in entry:
        t['surf'] = enc_list(entry['water_mons']['mons'], rates['water_mons'][0])
    if 'rock_smash_mons' in entry:
        t['rock-smash'] = enc_list(entry['rock_smash_mons']['mons'], rates['rock_smash_mons'][0])
    if 'fishing_mons' in entry:
        fr, groups = rates['fishing_mons']
        mons = entry['fishing_mons']['mons']
        for rod, idx in groups.items():
            t[rod.replace('_', '-')] = enc_list([mons[i] for i in idx], [fr[i] for i in idx])
    return [{'propertytype': 'encounterTable', 'type': 'class', 'value': t}]


def grass_zone_objects(fm, loc, table_id, next_id):
    """`encounters` objects (rect or polygon) over the map's tall grass."""
    grass = {(x, y) for y in range(fm.h) for x in range(fm.w) if fm.behavior(x, y) == F.MB_TALL_GRASS}
    solid = lambda t: fm.in_bounds(*t) and fm.collision(*t) and fm.behavior(*t) != F.MB_TALL_GRASS
    objs = []
    for n, comp in enumerate(zones.split_4conn(grass)):
        for shape in zones.zone_shapes(comp, solid):
            name = f'{loc}Grass{len(objs) + 1}'
            props = {'section': 'grass', 'table-id': table_id}
            if shape[0] == 'rect':
                _, x, y, w, h = shape
                objs.append(obj(next_id(), name, 'encounters', x, y, props, w, h))
            else:
                pts = shape[1]
                x0, y0 = pts[0]
                o = obj(next_id(), name, 'encounters', x0, y0, props, 0, 0)
                o['polygon'] = [{'x': (px - x0) * TS, 'y': (py - y0) * TS} for px, py in pts]
                objs.append(o)
    return objs


# ── Outdoor offsets in kanto.json ──────────────────────────────────────────

class Outdoor:
    """Finds where each FRLG town/route sits in kanto.json by tile matching."""

    def __init__(self, decomp, master):
        self.d, self.m = decomp, master
        self.w, self.h = master['width'], master['height']
        self.layers = [l['data'] for l in master['layers'] if l['type'] == 'tilelayer']
        self.locs = {}
        for l in master['layers']:
            if l['name'] == 'maps':
                for o in l['objects']:
                    x, y, w, h, _ = lib._zone_geometry(o)
                    self.locs[o['name']] = (x // TS, y // TS, w // TS, h // TS)
        self.index = None
        self.offsets = {}
        self._const_name = {decomp.map_json(n)['id']: n for n in self.locs
                            if (pathlib.Path(decomp.root) / 'data' / 'maps' / n / 'map.json').exists()}

    def _index(self):
        if self.index is None:
            self.index = collections.defaultdict(set)
            for ts in self.m['tilesets']:
                name = pathlib.PurePosixPath(ts['source']).stem
                path = lib.resolve_tileset_json(name)
                j = json.loads(path.read_text())
                for tid, k, _ in tileset_tiles(j, path.parent / j['image']):
                    self.index[k].add(ts['firstgid'] + tid)
        return self.index

    def gids_at(self, x, y):
        if not (0 <= x < self.w and 0 <= y < self.h):
            return set()
        return {d[y * self.w + x] & 0x1FFFFFFF for d in self.layers} - {0}

    def offset(self, frlg_name):
        """Master tile position of the FRLG map's (0, 0), or None.

        Scores every offset near the master's location rect by how many FRLG
        squares find one of their images in the master at that spot. The
        master is hand-polished, so only a fraction still match exactly:
        a clear peak (1.5x the runner-up) is accepted. Failing that, an
        offset where 2+ FRLG doors land on existing master warps is used."""
        if frlg_name in self.offsets:
            return self.offsets[frlg_name]
        res, how = None, ''
        loc = self.locs.get(frlg_name)
        if loc:
            fm = self.d.load_map(frlg_name)
            idx = self._index()
            sample = []
            for y in range(fm.h):
                for x in range(fm.w):
                    m = fm.metatile(x, y)
                    g = set()
                    for layers in ((0,), (0, 1), (1,)):
                        g |= idx.get(key16(fm.pair.render(m, layers)), set())
                    if g:
                        sample.append((x, y, g))
            doors = [(w['x'], w['y']) for w in fm.json.get('warp_events', [])]
            warp_tiles = set()
            for l in self.m['layers']:
                if l['name'] == 'interactions':
                    for o in l['objects']:
                        if o.get('type') == 'warp':
                            for i in range(max(1, int(o['width']) // TS)):
                                warp_tiles.add((int(o['x']) // TS + i, int(o['y']) // TS))
            lx, ly, lw, lh = loc
            scores = []
            for oy in range(ly - 10, ly + max(lh - fm.h, 0) + 11):
                for ox in range(lx - 10, lx + max(lw - fm.w, 0) + 11):
                    s = sum(1 for x, y, g in sample if g & self.gids_at(ox + x, oy + y))
                    hits = sum(1 for x, y in doors if (ox + x, oy + y) in warp_tiles)
                    scores.append((s, hits, ox, oy))
            scores.sort(reverse=True)
            if scores and scores[0][0] >= 8 and scores[0][0] >= 1.5 * scores[1][0]:
                res, how = (scores[0][2], scores[0][3]), f'tiles {scores[0][0]} vs {scores[1][0]}'
            else:
                by_hits = sorted(scores, key=lambda t: (-t[1], -t[0]))
                if by_hits and by_hits[0][1] >= 2 and (len(by_hits) < 2 or by_hits[1][1] < by_hits[0][1]):
                    res, how = (by_hits[0][2], by_hits[0][3]), f'{by_hits[0][1]} existing warps'
            if res is None:
                res, how = self._from_connections(frlg_name, fm)
            print(f'  outdoor {frlg_name}: ' + (f'offset {res} ({how})' if res else
                  f'UNRESOLVED (best tiles {scores[0][0] if scores else 0})'))
        self.offsets[frlg_name] = res
        return res

    def _from_connections(self, frlg_name, fm):
        """Offset from an FRLG map connection to a neighbour whose offset is
        found by tiles (open sea or heavily edited routes match too little)."""
        self.offsets.setdefault(frlg_name, None)     # guard against cycles
        votes = collections.Counter()
        for c in self.d.map_json(frlg_name).get('connections') or []:
            nname = self._const_name.get(c['map'])
            if not nname or nname == frlg_name:
                continue
            noff = self.offsets[nname] if nname in self.offsets else self.offset(nname)
            if noff is None:
                continue
            nfm = self.d.load_map(nname)
            k, dirn = c['offset'], c['direction']
            if dirn == 'right':
                votes[(noff[0] - fm.w, noff[1] - k)] += 1
            elif dirn == 'left':
                votes[(noff[0] + nfm.w, noff[1] - k)] += 1
            elif dirn == 'down':
                votes[(noff[0] - k, noff[1] - fm.h)] += 1
            elif dirn == 'up':
                votes[(noff[0] - k, noff[1] + nfm.h)] += 1
        if not votes:
            return None, ''
        (off, n), = votes.most_common(1)
        return off, f'{n}/{sum(votes.values())} connections agree'


# ── Master editing ─────────────────────────────────────────────────────────

def layer(master, name):
    return next(l for l in master['layers'] if l['name'] == name)


def resize_master(master, w2, h2):
    w, h = master['width'], master['height']
    if (w2, h2) == (w, h):
        return
    for l in master['layers']:
        if l['type'] != 'tilelayer':
            continue
        old = l['data']
        new = [0] * (w2 * h2)
        for y in range(min(h, h2)):  # rows past h2 are empty (generated, now stripped)
            new[y * w2:y * w2 + w] = old[y * w:(y + 1) * w]
        l['data'], l['width'], l['height'] = new, w2, h2
    master['width'], master['height'] = w2, h2


def strip_generated(master):
    """Remove generated objects and locations, clear their tiles."""
    w = master['width']
    maps = layer(master, 'maps')
    for o in maps['objects']:
        if is_gen(o):
            x0, y0 = int(o['x']) // TS, int(o['y']) // TS
            for l in master['layers']:
                if l['type'] == 'tilelayer':
                    for y in range(y0, y0 + int(o['height']) // TS):
                        for x in range(x0, x0 + int(o['width']) // TS):
                            l['data'][y * w + x] = 0
    for l in master['layers']:
        if l['type'] == 'objectgroup':
            l['objects'] = [o for o in l['objects'] if not is_gen(o)]


def tiled_layout(master):
    """Lay out generated objects as Tiled saves them (properties sorted by name, an opacity),
    so opening and saving the master in Tiled, or rerunning this script, changes nothing."""
    for l in master['layers']:
        if l['type'] == 'objectgroup':
            for o in l['objects']:
                if is_gen(o):
                    o.setdefault('opacity', 1)
                    o['properties'].sort(key=lambda p: p['name'])


def pack(items, width, top):
    """Shelf-pack (name, w, h) rects below `top`. Returns {name: (x, y)}."""
    pos, x, y, shelf = {}, 0, top, 0
    for name, w, h in sorted(items, key=lambda t: (-t[2], -t[1], t[0])):
        if x + w > width:
            x, y, shelf = 0, y + shelf + 1, 0
        pos[name] = (x, y)
        x += w + 1
        shelf = max(shelf, h)
    return pos


def next_id_fn(master):
    def nxt():
        master['nextobjectid'] = master.get('nextobjectid', 1) + 1
        return master['nextobjectid'] - 1
    # Called after strip_generated: number on from the highest surviving id,
    # so a rerun gives generated objects the same ids (and the same file).
    ids = [o['id'] for l in master['layers'] if l['type'] == 'objectgroup' for o in l['objects']]
    master['nextobjectid'] = max([1] + [i + 1 for i in ids])
    return nxt


# ── Main ───────────────────────────────────────────────────────────────────

# ── NPCs, trainers, signs, static Pokémon ──────────────────────────────────

# Hand-built maps that hold FRLG content: FRLG map → (master, location, offset
# of FRLG (0, 0) from the location's top-left). Found by tile matching; the
# hand-built maps are polished, so the peak is fixed here rather than
# re-searched each run. The Pokémon Centers / Marts are one generic map each:
# a center's people are in VARIANT_EVENTS.
HAND_EVENTS = {
    'PalletTown_PlayersHouse_1F': ('inside', 'HeroHouseF1', (0, 1)),
    'PalletTown_PlayersHouse_2F': ('inside', 'HeroHouseF2', (0, 1)),
    'PalletTown_RivalsHouse': ('inside', 'RivalHouse', (1, 1)),
    'PalletTown_ProfessorOaksLab': ('inside', 'ProfLab', (1, 1)),
    'ViridianCity_House': ('inside', 'ViridianCityHouse', (1, 1)),
    'ViridianCity_Gym': ('inside', 'ViridianGym', (0, 0)),
    'PewterCity_Gym': ('inside', 'PewterGym', (0, 0)),
    'CeruleanCity_Gym': ('inside', 'CeruleanGym', (0, 0)),
    'VermilionCity_Gym': ('inside', 'VermilionGym', (0, 0)),
    'CeladonCity_Gym': ('inside', 'CeladonGym', (0, 0)),
    'FuchsiaCity_Gym': ('inside', 'FushsiaGym', (0, 0)),
    'SaffronCity_Gym': ('inside', 'SaffronGym', (0, 0)),
    'CinnabarIsland_Gym': ('inside', 'CinnabarGym', (0, 0)),
    'ViridianForest': ('dungeons', 'ViridianForest', (19, 7)),
}
# One shared location standing for several FRLG maps: FRLG map → (master,
# location, offset as in HAND_EVENTS, variant). Its events are placed with an
# only_if on that variant, the warp-variant of the town's door into the shared
# map, so each town's center has its own people. The nurse is the location's own.
CENTER_OFFSET = (1, 1)   # LAYOUT_POKEMON_CENTER_1F in the PokemonCenter location (tile matched)
VARIANT_EVENTS = {
    f'{town}_PokemonCenter_1F': ('inside', 'PokemonCenter', CENTER_OFFSET, variant)
    for town, variant in (
        ('ViridianCity', 'viridian'), ('PewterCity', 'pewter'), ('Route4', 'mtmoon'),
        ('CeruleanCity', 'cerulean'), ('Route10', 'route10'), ('VermilionCity', 'vermilion'),
        ('LavenderTown', 'lavender'), ('CeladonCity', 'celadon'), ('FuchsiaCity', 'fuchsia'),
        ('SaffronCity', 'saffron'), ('CinnabarIsland', 'cinnabar'))
}
MART_OFFSET = (0, 1)     # LAYOUT_MART in the PokeMart location
VARIANT_EVENTS.update({
    f'{town}_Mart': ('inside', 'PokeMart', MART_OFFSET, variant)
    for town, variant in (
        ('ViridianCity', ('viridian', 'viridian_oaks_parcel')),    # the same shop, before and after Oak's Parcel
        ('PewterCity', 'pewter'), ('CeruleanCity', 'cerulean'), ('VermilionCity', 'vermilion'),
        ('LavenderTown', 'lavender'), ('FuchsiaCity', 'fuchsia'), ('SaffronCity', 'saffron'),
        ('CinnabarIsland', 'cinnabar'))
})
# Events FRLG doesn't have where this Kanto needs them, in the coordinates of
# the map's json as place() gets it (padded maps: padded, i.e. FRLG + pad).
EXTRA_EVENTS = {}
# The birds' "Gyaoo!" is a shared text the first-text scan doesn't reach.
STATIC_CRY = {'ZAPDOS': 'Gyaoo!', 'ARTICUNO': 'Gyaoo!', 'MOLTRES': 'Gyaoo!'}
# Story NPCs of these maps are hand-scripted already (Mom, Daisy, Oak, aides).
NO_NPC_MAPS = {'PalletTown_PlayersHouse_1F', 'PalletTown_PlayersHouse_2F', 'PalletTown_RivalsHouse',
               'PalletTown_ProfessorOaksLab'}
KIND_TYPE = {'item': 'item', 'hidden': 'item', 'trainer': 'trainer', 'static': 'pkmn', 'pokemon': 'pkmn',
             'npc': 'npc', 'sign': 'sign'}
CONTENT_TYPES = set(KIND_TYPE.values())


def flag_key(flag):
    """FLAG_HIDE_ZAPDOS → hide_zapdos (a game flag in worlds/kanto/flags.js)."""
    return flag[len('FLAG_'):].lower()


# FRLG hides them when GIOVANNI is beaten under the Game Corner: his own flag says so.
STORY_FLAGS = {'FLAG_HIDE_CELADON_ROCKETS': 'trainer_defeated_RocketHideoutBF4Giovanni'}


def only_if_false(key):
    return {'name': 'only_if', 'propertytype': 'only-if', 'type': 'class',
            'value': {'key': key, 'value': [{'type': 'string', 'value': 'false'}]}}


def variants(variant):
    return variant if isinstance(variant, tuple) else (variant,)


def variant_name(variant):
    """What the variant adds to the names of its objects."""
    return variants(variant)[0].capitalize() if variant else ''


def only_if_variant(variant):
    return {'name': 'only_if', 'propertytype': 'only-if', 'type': 'class',
            'value': {'type': 'variant', 'value': [{'type': 'string', 'value': v} for v in variants(variant)]}}


def variant_of(o):
    """The variants an object is limited to by its only_if, or None (all of them)."""
    oi = props_of(o).get('only_if')
    if not isinstance(oi, dict) or oi.get('type') != 'variant' or oi.get('comparison', 'eq') not in ('eq', 'in'):
        return None
    return {v.get('value') if isinstance(v, dict) else v for v in oi.get('value', [])}


def cmd(_cmd, **value):
    return {'propertytype': 'cmd-' + _cmd, 'type': 'class', 'value': dict(cmd=_cmd, **value)}


class Events:
    """Adds the FRLG object/bg events a master is missing (see
    docs/kanto-interiors-from-frlg.md, "NPCs, trainers, signs")."""

    def __init__(self, d, extra):
        self.d = d
        self.extra = extra
        self.scripts = E.Scripts(d.root)
        self.story = set()      # scripts frlg_sevii_story.py places
        self.trainers = E.Trainers(d.root)
        self.rematches = R.rows(d.root)
        self.species = E.species_numbers(d.root)
        self.init_hidden = E.init_hidden_flags(d.root)
        self.added = collections.Counter()
        self.skipped = collections.defaultdict(list)
        self.flags = collections.defaultdict(set)     # game flag → objects it hides
        self._solid_cache = {}
        self.verbose = False

    def place(self, fn, master, nxt, ox, oy, mj, w, h, base, generated, variant=None):
        """Add the missing events of FRLG map `fn`, whose (0, 0) is master
        tile (ox, oy). `mj` is its map.json (padded coords for padded maps);
        `generated`: its items were made by the map stage already. `variant`:
        the events are only there in that map variant (VARIANT_EVENTS), and
        objects of the location's other variants don't count."""
        inter = layer(master, 'interactions')['objects']
        names = {o['name'] for l in master['layers'] if l['type'] == 'objectgroup' for o in l['objects']}
        here = [o for o in inter if variant is None or variant_of(o) is None or variant_of(o) & set(variants(variant))]
        pool = [o for o in here if o.get('type') in CONTENT_TYPES and not is_gen(o)
                and ox - 1 <= o['x'] / TS < ox + w + 1 and oy - 1 <= o['y'] / TS < oy + h + 1]
        used = set()
        taken = {(int(o['x']) // TS, int(o['y']) // TS) for o in here if o.get('type') in CONTENT_TYPES | {'warp'}}
        # The tile the PC is used from (facing up) stays free.
        taken |= {(int(o['x']) // TS, int(o['y']) // TS + 1) for o in here if o.get('type') == 'pokecenterComputer'}
        warps = {(int(o['x']) // TS + i, int(o['y']) // TS) for o in inter if o.get('type') == 'warp'
                 for i in range(max(1, int(o.get('width', 0)) // TS))}
        self._warps = warps

        def uniq(stem):
            n, i = stem, 1
            while n in names:
                i += 1
                n = f'{stem}{i}'
            names.add(n)
            return n

        events = E.classify(mj, self.scripts, self.trainers, self.d.item_ball_item, self.species) \
            + EXTRA_EVENTS.get(fn, [])
        for e in sorted(events, key=lambda e: e.kind != 'trainer'):   # trainers claim by name first
            if e.kind == 'skip':
                if e.data.get('why') == 'dynamic sprite':
                    self.skipped['dynamic sprite'].append(f'{fn} ({e.x},{e.y}) {e.data["script"]}')
                continue
            if generated and e.kind in ('item', 'hidden'):
                continue
            if self._covered(e, pool, used, ox, oy):
                continue
            o = self._make(fn, e, ox + e.x, oy + e.y, base, uniq, nxt)
            if o and variant:
                if o['type'] == 'sign':   # signs have no only_if: it would be there in every variant
                    self.skipped['sign in a shared map (signs have no only_if)'].append(f'{fn} {o["name"]}')
                    o = None
                elif any(p['name'] == 'only_if' for p in o['properties']):
                    self.skipped['hidden by a flag in a shared map (one only_if)'].append(f'{fn} {o["name"]}')
                    o = None
                else:
                    o['properties'].insert(0, only_if_variant(variant))
            if o and not self._snap(fn, master, o, taken):
                o = None
            if o:
                taken.add((int(o['x']) // TS, int(o['y']) // TS))
                for p in o['properties']:
                    if p['name'] == 'only_if' and p['value'].get('key'):
                        self.flags[p['value']['key']].add(o['name'])
                inter.append(o)
                self.added[(KIND_TYPE[e.kind] if e.kind not in ('static', 'hidden') else e.kind)] += 1

    def _solid(self, master):
        """(x, y) → whether a tile of `master` (below `top`) collides."""
        if id(master) not in self._solid_cache:
            solid = set()
            for ts in master['tilesets']:
                stem = pathlib.PurePosixPath(ts['source']).stem
                if stem == EXTRA_NAME:   # in memory: this run's new tiles aren't saved yet
                    solid.update(ts['firstgid'] + i for i, (k, p) in enumerate(self.extra.tiles)
                                 if p.get('ge_collide'))
                    continue
                path = lib.resolve_tileset_json(stem)
                for t in json.loads(path.read_text()).get('tiles', []):
                    if any(p['name'] == 'ge_collide' and p.get('value') for p in t.get('properties', [])):
                        solid.add(ts['firstgid'] + t['id'])
            w = master['width']
            data = [l['data'] for l in master['layers'] if l['type'] == 'tilelayer' and l['name'] not in ('top', 'sky')]
            self._solid_cache[id(master)] = lambda x, y: any(d[y * w + x] & 0x1FFFFFFF in solid for d in data)
        return self._solid_cache[id(master)]

    def _snap(self, fn, master, o, taken):
        """Fit an event to the hand-made tiles. Signs stand on a solid tile
        (the post, a statue's base, a machine), never on a door; people and
        Pokémon on a free walkable one. Where the master differs by a tile,
        move it to a neighbour that fits. False when none does: the master
        has nothing there (the event is dropped and reported)."""
        if o['type'] not in ('sign', 'npc', 'pkmn', 'trainer') or fn in V.FRAMES:   # those are FRLG's own tiles, swimmers' water too
            return True
        solid = self._solid(master)
        x, y = int(o['x']) // TS, int(o['y']) // TS
        if o['type'] == 'sign':
            if (x, y) in self._warps:
                self.skipped['sign dropped: on a door'].append(f'{fn} ({x},{y}) {o["name"]}')
                return False
            fits = lambda t: solid(*t) and t not in self._warps
        else:
            fits = lambda t: not solid(*t) and t not in taken
        if fits((x, y)):
            return True
        for dx, dy in ((0, 1), (0, -1), (-1, 0), (1, 0)):
            if fits((x + dx, y + dy)):
                o['x'], o['y'] = (x + dx) * TS, (y + dy) * TS
                self.skipped[f'{o["type"]} moved one tile to fit the master'].append(f'{fn} {o["name"]}')
                return True
        self.skipped['dropped: the master has no place for it'].append(f'{fn} {o["type"]} ({x},{y}) {o["name"]}')
        return False

    def _covered(self, e, pool, used, ox, oy):
        """A hand-made object already stands for this event: same item
        nearby, same trainer by name anywhere in the map (or one within 2
        tiles), or one of the same type within 2 tiles."""
        tx, ty = ox + e.x, oy + e.y
        want = KIND_TYPE[e.kind]
        best = None
        for o in pool:
            if id(o) in used or o['type'] != want:
                continue
            dist = abs(int(o['x']) // TS - tx) + abs(int(o['y']) // TS - ty)
            p = props_of(o)
            if e.kind in ('item', 'hidden'):
                if str(p.get('item', '')).lower() != E.item_id(e.data['item']).lower():
                    continue
                lim = 8
            elif e.kind == 'trainer':
                nm = self.trainers.info.get(e.data['trainer'][0], {}).get('name', '').lower()
                lim = 999 if nm and str(p.get('trainer-name', '')).lower() == nm else 2
            else:
                lim = 2
            if dist <= lim and (best is None or dist < best[0]):
                best = (dist, o)
        if best:
            used.add(id(best[1]))
        return best is not None

    def _make(self, fn, e, x, y, base, uniq, nxt):
        dd = e.data
        flag = dd.get('flag') or '0'
        if flag in self.init_hidden:
            self.skipped['story (appears later)'].append(f'{fn} {e.kind} {dd.get("gfx")} ({e.x},{e.y}) {flag}')
            return None
        if e.kind == 'npc' and fn in NO_NPC_MAPS:
            return None
        if e.kind in ('item', 'hidden'):
            it = A.hidden_item(dd) if e.kind == 'hidden' else E.item_id(dd['item'])
            stem = base + ('HiddenCoins' if it == 'coins' else ('Hidden' if e.kind == 'hidden' else '') + camel(dd['item'][5:]))
            p = A.hidden_props(dd, it) if e.kind == 'hidden' else {'item': it}
            return obj(nxt(), uniq(stem), 'item', x, y, p)
        if dd.get('script') in M.PLACED | Q.PLACED | frlg_tutors.PLACED | frlg_cerulean.PLACED | self.story:
            return None
        if e.kind == 'npc' and (fn, dd['gfx']) in I.SCENE_PEOPLE and dd.get('script') in ('0x0', None):
            return None     # they come and go in a scene
        by_hand = {**C.SCRIPTS, **Z.SCRIPTS, **A.scripts(self.scripts.text), **H.scripts(self.scripts.text),
                   **R.scripts(self.scripts.text), **Y.scripts(self.scripts.text),
                   **T.scripts(self.scripts.text), **G.scripts(self.scripts.text),
                   **Q.scripts(self.scripts.text), **S.scripts(self.scripts.text), **V.scripts(self.scripts.text)}
        if e.kind == 'npc' and dd.get('script') in by_hand:
            return obj(nxt(), uniq(base + camel(dd['gfx'])), 'npc', x, y,
                       {'overworld-texture': E.GFX_TEXTURE.get(dd['gfx'], E.DEFAULT_TEXTURE), 'script': by_hand[dd['script']],
                        'script-repeatable': True, **S.rocket(flag),
                        **E.movement(dd['movement'], dd['range'])})
        why = self.scripts.scripted(dd.get('script') or '') if e.kind in ('npc', 'sign', 'pokemon') else None
        if why:
            self.skipped['scripted (needs hand scripting)'].append(f'{fn} {e.kind} ({e.x},{e.y}) {dd["script"]}: {why}')
            return None
        if e.kind == 'sign':
            if not dd.get('text'):
                self.skipped['sign without text'].append(f'{fn} ({e.x},{e.y}) {dd.get("script")}')
                return None
            return obj(nxt(), uniq(base + 'Sign'), 'sign', x, y, {'text': dd['text'], **E.player_facing(dd.get('facing', ''))})
        mv = E.movement(dd['movement'], dd['range'])
        extra = []
        if flag.startswith('FLAG_HIDE_') and e.kind in ('npc', 'pokemon'):
            # Visible at a new game, hidden by a story event FRLG fires later.
            extra.append(only_if_false(STORY_FLAGS.get(flag) or flag_key(flag)))
        if e.kind == 'trainer':
            const, intro, defeat, post, op = dd['trainer']
            info = self.trainers.info.get(const, {})
            sight = int(dd['sight']) if dd['sight'].isdigit() else 0
            if const.startswith('TRAINER_LEADER_'):
                sight = 0  # gym leaders battle when spoken to; they don't spot the player
            p = {'trainer-name': E.display_name(info.get('name', '')),
                 **E.look(dd['gfx'], info.get('pic')),
                 'seen-radius': sight if dd['trainer_type'] not in ('TRAINER_TYPE_NONE', '0', '') else 0, **mv}
            for k, v in (('text-intro', intro), ('text-defeated', defeat), ('text-post-defeat', post)):
                if v:
                    p[k] = v
            p.update(N.trainer(dd['script'], self.scripts.text))
            p.update(S.rocket(flag))
            who = re.match(r'TRAINER_(?:LEADER|ELITE_FOUR)_([A-Z]+)', const)
            if who:
                p.update({'vs-banner-color': VS_BANNER.get(who[1], 'yellow'), 'vs-screen': True})
            name, team, i = info.get('name', 'trainer'), self.trainers.team(const), None
            if op == 'trainerbattle_double':
                i = D.half(info, dd['script'])
                name, team = D.halves(info)[i], team[i:i + 1]
                p['trainer-name'] = name
                p.update(D.props(info, i, base, D.pairs(self.scripts, self.trainers)[const, i]))
            p.update(Q.trainers(self.scripts.text).get(base + camel(name.replace(' ', '_')), {}))
            o = obj(nxt(), uniq(base + camel(name.replace(' ', '_'))), 'trainer', x, y, p)
            o['properties'].insert(-1, {'name': 'trainer-pokemon', 'type': 'list', 'value': team})
            if self.trainers.items(const):
                o['properties'].insert(-1, {'name': 'trainer-items', 'type': 'list', 'value': self.trainers.items(const)})
            o['properties'][:-1] = sorted(o['properties'][:-1], key=lambda q: q['name'])
            if const in self.rematches:
                intro = R.intros(self.scripts).get((const, dd['script']))
                R.put(o, R.props(const, self.rematches, intro, self.trainers, i))
            return o
        if e.kind == 'npc':
            if not dd.get('text'):
                self.skipped['NPC without plain text (scripted)'].append(f'{fn} {dd["gfx"]} ({e.x},{e.y}) {dd["script"]}')
                return None
            if dd['gfx'] not in E.GFX_TEXTURE:
                self.skipped['sprite stand-in ' + E.DEFAULT_TEXTURE].append(f'{fn} {dd["gfx"]}')
            p = {'overworld-texture': E.GFX_TEXTURE.get(dd['gfx'], E.DEFAULT_TEXTURE), 'text': dd['text'], **mv}
            o = obj(nxt(), uniq(base + camel(dd['gfx'])), 'npc', x, y, p)
            o['properties'][:0] = extra
            return o
        # pokemon / static
        if e.kind == 'pokemon' and not dd.get('text'):
            self.skipped['Pokémon without text'].append(f'{fn} {dd["gfx"]} ({e.x},{e.y})')
            return None
        sp_const, level = dd['wild'] if e.kind == 'static' else (None, None)
        if e.kind == 'static':
            name = uniq(base + camel(sp_const[len('SPECIES_'):]))
            key = flag_key(flag) if flag != '0' else 'frlg_' + name.lower()
            text = dd.get('text') or STATIC_CRY.get(dd['gfx'])
            script = ([cmd('text', text=text)] if text else []) + [
                cmd('start_battle', type='wild',
                    team=[{'propertytype': 'trainer-pokemon', 'type': 'class',
                           'value': {'level': level, 'species': E.species_id(sp_const)}}]),
                # Gone unless the player blacked out (FRLG keeps it then).
                cmd('if_var', key='battle_result', comparison='neq', value='lost', then=[
                    cmd('set_flag', key=key, value=True),
                    cmd('remove_npc', name=name),
                ]),
            ]
            if dd['gfx'] == 'ITEM_BALL':                 # an "item" that is an ELECTRODE
                o = obj(nxt(), name, 'npc', x, y, {'overworld-texture': 'pokeball', **mv})
            else:
                o = obj(nxt(), name, 'pkmn', x, y, {'texture': str(dd['dex']), **mv})
            o['properties'][:0] = [only_if_false(key), {'name': 'script', 'type': 'list', 'value': script}]
            return o
        p = {'texture': str(dd['dex']), 'text': dd['text'], **mv}
        o = obj(nxt(), uniq(base + camel(dd['gfx'])), 'pkmn', x, y, p)
        o['properties'][:0] = extra
        return o

    def report(self):
        print('\nEvents added:', dict(self.added))
        for why, items in sorted(self.skipped.items()):
            print(f'  {len(items)} — {why}')
            if self.verbose or why.startswith(('scripted', 'sign dropped', 'dropped', 'story', 'double')):
                for i in items:
                    print('      ' + i)
        print('  game flags used (worlds/kanto/flags.js):', ', '.join(sorted(self.flags)))


def select_maps(d):
    G = d.map_groups()
    chosen, skipped = [], []
    for g in G['group_order']:
        if SKIP_GROUP_RE.search(g) and g != 'gMapGroup_Dungeons':
            continue
        for name in G[g]:
            if name not in KEEP_MAPS and (name in SKIP_MAPS or SKIP_MAP_RE.search(name)):
                skipped.append(name)
                continue
            chosen.append(name)
    chosen += V.MAPS    # the Sevii Islands, whose groups are skipped above
    return chosen, [n for n in skipped if n not in V.MAPS]


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0])
    ap.add_argument('--decomp', default=str(DEFAULT_DECOMP))
    ap.add_argument('--dry-run', action='store_true')
    args = ap.parse_args()

    d = F.Decomp(args.decomp)
    rates = d.wild_rates()
    wild = d.wild_encounters()
    # `masters` are packed: a generated map goes where there's room. The outdoor maps made here (frlg_sevii.py) have
    # their place, so the outdoor master joins the two only once they're packed.
    masters = {'inside': json.loads(INSIDE_MASTER.read_text()),
               'dungeons': json.loads(DUNGEON_MASTER.read_text())}
    outdoor_master = json.loads(OUTDOOR_MASTER.read_text())
    outdoor = Outdoor(d, outdoor_master)
    extra = ExtraTileset()

    names, skipped = select_maps(d)
    print(f'{len(names)} FRLG maps to generate; skipped {len(skipped)}: {", ".join(skipped)}')
    fmaps = {n: I.after(n, d.load_map(n)) for n in names}
    which = {n: HOSTED[n][0] if n in HOSTED else 'outdoor' if n in V.FRAMES else
             'dungeons' if fm.layout['primary_tileset'] == 'gTileset_General' else 'inside'
             for n, fm in fmaps.items()}
    # A hosted map's surroundings are its location's hand-made scenery, not FRLG's border.
    fmaps = {n: V.framed(d, fm, n) if n in V.FRAMES else fm if n in HOSTED or d.border_is_black(fm) else d.padded(fm, *PAD[which[n]])
             for n, fm in fmaps.items()}
    padded = sorted(n for n, fm in fmaps.items() if fm.pad != (0, 0))
    print(f'padded {len(padded)} maps with a non-black border: {", ".join(padded)}')
    by_const = {fm.const: n for n, fm in fmaps.items()}
    outdoor_names = set(d.map_groups()['gMapGroup_TownsAndRoutes'])
    outdoor_const = {d.map_json(n)['id']: n for n in outdoor_names}

    # Where each generated location was (x, y, w, h in tiles), so a rerun keeps it there.
    before = {key: {o['name']: tuple(int(o[k]) // TS for k in ('x', 'y', 'width', 'height'))
                    for o in layer(m, 'maps')['objects'] if is_gen(o)}
              for key, m in masters.items()}

    # Existing (hand-made) location names must not be reused, except by the maps they host.
    for key, m in masters.items():
        strip_generated(m)
        existing = {o['name'] for o in layer(m, 'maps')['objects']}
        clash = [loc_name(n) for n in names if which[n] == key and n not in HOSTED and loc_name(n) in existing]
        if clash:
            sys.exit(f'generated names clash with hand-made locations in {key}: {clash}')
    strip_generated(outdoor_master)
    resize_master(outdoor_master, max(outdoor_master['width'], V.WIDTH), outdoor_master['height'])

    # Each hosted map's location, and where its FRLG (0, 0) lands in the master. Warps into the
    # map name its scene and warpLocations after the FRLG map, so the location must too.
    hosts, places = {}, {}
    for n, (key, lname, (dx, dy)) in HOSTED.items():
        if n not in names:
            continue
        lo = next((o for o in layer(masters[key], 'maps')['objects'] if o['name'] == lname), None)
        if lo is None or lname != loc_name(n):
            sys.exit(f'HOSTED {n}: needs a location named {loc_name(n)} in {key}')
        x, y = int(lo['x']) // TS + dx, int(lo['y']) // TS + dy
        if not (dx >= 0 and dy >= 0 and dx + fmaps[n].w <= int(lo['width']) // TS
                and dy + fmaps[n].h <= int(lo['height']) // TS):
            sys.exit(f'HOSTED {n}: {fmaps[n].w}x{fmaps[n].h} at ({dx},{dy}) is not inside {lname}')
        hosts[n], places[n] = lo, (x, y)

    # frlg_extra grows at its end, so it must be each master's last tileset.
    gid_maps = {}
    for key, m in masters.items():
        remap = move_extra_last(m)
        if remap:
            gid_maps[key] = remap_gid_map(GID_MAPS[key], remap)
            print(f'{key}: moved {EXTRA_NAME} to the last tileset, renumbering the gids after it')

    cats = {k: Catalogue(m, extra) for k, m in masters.items()}
    ids = {k: next_id_fn(m) for k, m in masters.items()}
    out_id = next_id_fn(outdoor_master)
    scripts = E.Scripts(d.root)
    texts = scripts.text
    story = frlg_script.Ctx(scripts, masters['inside'], d.root)     # the Sevii Islands' story scripts

    # A location made by an earlier run stays where it is, if its size is unchanged: hand-made
    # objects (trainers, NPCs, signs) are placed inside generated locations and don't move
    # with them. New (or resized) ones are packed below everything else.
    for key, m in masters.items():
        bottom = 0
        for o in layer(m, 'maps')['objects']:
            bottom = max(bottom, int(o['y'] + o['height']) // TS)
        for l in m['layers']:
            if l['type'] == 'tilelayer':
                rows = [i // m['width'] for i, g in enumerate(l['data']) if g]
                bottom = max([bottom] + [r + 1 for r in rows])
        items = [(n, fmaps[n].w, fmaps[n].h) for n in names if which[n] == key and n not in HOSTED]
        pos = {n: before[key][loc_name(n)][:2] for n, w, h in items
               if before[key].get(loc_name(n), ())[2:] == (w, h)}
        fresh = [it for it in items if it[0] not in pos]
        top = max([bottom] + [y + fmaps[n].h for n, (x, y) in pos.items()])
        pos.update(pack(fresh, max(PACK_WIDTH[key], m['width']), top + 2))
        w2 = max(m['width'], PACK_WIDTH[key])
        # Fit the canvas to the content, so it shrinks again if the generated
        # area does (bottom already covers every hand-made tile and object).
        h2 = max(bottom, max(y + fmaps[n].h for n, (x, y) in pos.items()) + 1)
        resize_master(m, w2, h2)
        places.update(pos)
        print(f'{key}: {len(items) - len(fresh)} locations kept in place, {len(fresh)} placed below row {top}, '
              f'canvas {w2}x{h2}')
        # Hand-made objects left behind by a location that moved (resized, or no longer made).
        for name, (x, y, w, h) in sorted(before[key].items()):
            n = next((n for n, *_ in items if loc_name(n) == name), None)
            if n is not None and pos[n] == (x, y):
                continue
            left = [o['name'] for l in m['layers'] if l['type'] == 'objectgroup' and l['name'] != 'maps'
                    for o in l['objects'] if x * TS <= o['x'] < (x + w) * TS and y * TS <= o['y'] < (y + h) * TS]
            if left:
                print(f'  {name} moved: hand-made objects left at its old place, move them by hand: '
                      f'{", ".join(left)}')

    masters['outdoor'], ids['outdoor'] = outdoor_master, out_id
    cats['outdoor'] = Catalogue(outdoor_master, extra)
    places.update({n: V.place(n) for n in V.FRAMES})

    falls_down, fall_lands = P.falls(d, names)
    unresolved = []
    kept = set()
    for n in names:
        fm, key = fmaps[n], which[n]
        m, cat, nxt = masters[key], cats[key], ids[key]
        loc = loc_name(n)
        ox, oy = places[n]
        print(f'{loc}: {fm.w}x{fm.h} at ({ox},{oy}) [{key}]')

        tiles = convert_tiles(fm, cat)
        if n in V.FRAMES:
            for i in V.blocked_water(fm, tiles['water']):   # surfing goes over the water tile's own ge_collide
                tiles['subground'][i] = cat.get(EMPTY_KEY, {'ge_collide': True}, lambda p: p == {'ge_collide': True})
        if n in HOSTED:
            # Nothing hand-made marks this rectangle as generated, so clear it here
            # (strip_generated does it for a generated location).
            for l in m['layers']:
                if l['type'] == 'tilelayer':
                    for y in range(oy, oy + fm.h):
                        l['data'][y * m['width'] + ox:y * m['width'] + ox + fm.w] = [0] * fm.w
        for lname, data in tiles.items():
            L = layer(m, lname)['data']
            for y in range(fm.h):
                for x in range(fm.w):
                    L[(oy + y) * m['width'] + ox + x] = data[y * fm.w + x]

        inter = layer(m, 'interactions')['objects']
        warps = fm.json.get('warp_events', [])
        warp_tiles = {(w['x'], w['y']) for w in warps}
        for i, w in enumerate(warps):
            if w['dest_map'] in V.NOT_BUILT:
                continue
            if (n, i) in fall_lands:  # only where a fall ends: no way back up
                inter.append(obj(nxt(), f'{loc}W{i}', 'warpLocation', ox + w['x'], oy + w['y'],
                                 {**({'surf': True} if fall_lands[(n, i)] else {}), 'warp-dir': 'down'}))
                continue
            ax, ay, face = arrival(fm, w['x'], w['y'], warp_tiles)
            inter.append(obj(nxt(), f'{loc}W{i}', 'warpLocation', ox + ax, oy + ay, {'warp-dir': face}))
            dest, did = w['dest_map'], str(w['dest_warp_id'])
            if dest in by_const:
                to = by_const[dest]
                p = {'warp': 'KantoWorld' if to in V.FRAMES else 'Kanto' + loc_name(to), 'warp-location': f'{loc_name(by_const[dest])}W{did}'}
            elif dest in EXISTING_DEST and did in EXISTING_DEST[dest][1]:
                scene, wl = EXISTING_DEST[dest]
                p = {'warp': scene, 'warp-location': wl[did]}
            elif dest in outdoor_const or dest in ALIAS_DEST:
                if dest in ALIAS_DEST:
                    oname, did = ALIAS_DEST[dest][0], str(ALIAS_DEST[dest][1])
                else:
                    oname = outdoor_const[dest]
                off = outdoor.offset(oname)
                ow = d.map_json(oname)['warp_events']
                if off is None or int(did) >= len(ow):
                    p = {'warp': '_lastmap_'}
                    unresolved.append(f'{loc} W{i} → {oname} #{did} (_lastmap_)')
                else:
                    ofm = d.load_map(oname)
                    door = ow[int(did)]
                    otiles = {(q['x'], q['y']) for q in ow}
                    bx, by, bface = arrival(ofm, door['x'], door['y'], otiles)
                    out_name = f'{loc}W{i}Out'
                    objs = layer(outdoor_master, 'interactions')['objects']
                    objs.append(obj(out_id(), out_name, 'warpLocation', off[0] + bx, off[1] + by,
                                    {**({'cycling_road': True} if out_name in Y.ROAD_SIDE else {}),
                                     'warp-dir': bface}))
                    # Every outdoor tile of that door (FRLG doors on docks and
                    # gate edges are 2-3 warps wide) leads in here, to the exit its own
                    # event names: the middle of a mat 3 wide, not this first one (W{i}).
                    door_tiles = [(q['x'], q['y'], q['dest_warp_id']) for q in ow if q['dest_map'] == door['dest_map']
                                  and abs(q['x'] - door['x']) + abs(q['y'] - door['y']) <= 2]
                    for n_, (qx, qy, qid) in enumerate(door_tiles):
                        tx, ty = off[0] + qx, off[1] + qy
                        hit = next((o for o in objs if o.get('type') == 'warp'
                                    and o['x'] <= tx * TS < o['x'] + max(o['width'], TS)
                                    and o['y'] <= ty * TS < o['y'] + max(o['height'], TS)), None)
                        if hit is None:
                            objs.append(obj(out_id(), f'{loc}W{i}Door' + (str(n_) if n_ else ''), 'warp', tx, ty,
                                            {'warp': 'Kanto' + loc, 'warp-location': f'{loc}W{qid}',
                                             **W.door_props(outdoor_master, tx, ty)}))
                        elif not is_gen(hit):
                            hp = props_of(hit)
                            kept.add(f'{oname} door ({tx},{ty}) keeps existing warp {hit["name"]!r} → '
                                     f'{hp.get("warp")}/{hp.get("warp-location")} (not {loc})')
                    p = {'warp': 'KantoWorld', 'warp-location': out_name}
            elif dest == 'MAP_DYNAMIC':
                p = {'warp': '_lastmap_'}
            else:
                p = {}
                unresolved.append(f'{loc} W{i} → {dest} #{did} (no target, wire by hand)')
            if (n, i) in falls_down:
                p['fall'] = True
            if W.mat_edge(fm, w):
                continue  # FRLG's mats only work in the middle
            p.update(W.props(d, fm, i))
            o = obj(nxt(), f'{loc}Warp{i}', 'warp', ox + w['x'], oy + w['y'], p)
            shut = G.warp_only_if(n, i) or I.warp_only_if(n, i)
            if shut:
                o['properties'].append({'name': 'only_if', 'propertytype': 'only-if', 'type': 'class', 'value': shut})
            inter.append(o)

        for name, otype, x, y, w, h, p in P.objects(d, n, fm) + Z.objects(n, fm) + Y.objects(n, fm, texts) \
                + G.objects(n, fm, texts) + X.objects(n, fm, texts) + M.objects(n, fm) \
                + Q.objects(n, fm, texts) + (S.objects(n, fm, scripts) if n not in S.OUTDOOR_MAPS else []) \
                + (frlg_tutors.objects(n, fm, texts) if n not in frlg_tutors.OUTDOOR_MAPS else []) \
                + V.objects(n, fm, texts, masters['inside']) + I.objects(n, fm, story) \
                + frlg_league.objects(n, fm, masters['inside'], d.root, story):
            only_if = p.pop('only_if', None)
            o = obj(nxt(), name, otype, ox + x, oy + y, p, w, h)
            if only_if:
                o['properties'].append({'name': 'only_if', 'propertytype': 'only-if', 'type': 'class', 'value': only_if})
            inter.append(o)
        if n in P.SWITCHES:
            for _, (x, y), _ in P.SWITCHES[n]:
                for j, gid in enumerate(P.barrier_gids(cat, fm.pair)):
                    layer(m, 'ground')['data'][(oy + fm.pad[1] + y + j) * m['width'] + ox + fm.pad[0] + x] = gid

        for x, y, gid in G.cover(n, cat, fm) + I.cover(n, cat, fm):
            layer(m, 'ground')['data'][(oy + y) * m['width'] + ox + x] = gid

        seen = collections.Counter()
        def uniq(base):
            seen[base] += 1
            return base if seen[base] == 1 else f'{base}{seen[base]}'
        for o in fm.json.get('object_events', []):
            if o.get('graphics_id') == 'OBJ_EVENT_GFX_ITEM_BALL':
                it = d.item_ball_item(o.get('script', ''))
                if it:
                    o = obj(nxt(), uniq(loc + camel(it[5:])), 'item', ox + o['x'], oy + o['y'], {'item': E.item_id(it)})
                    if X.item_only_if(o['name']):
                        o['properties'].append({'name': 'only_if', 'propertytype': 'only-if', 'type': 'class',
                                                'value': X.item_only_if(o['name'])})
                    inter.append(o)
        for b in fm.json.get('bg_events', []):
            if b.get('type') == 'hidden_item':
                it = A.hidden_item(b)
                inter.append(obj(nxt(), uniq(loc + 'Hidden' + ('Coins' if it == 'coins' else camel(b['item'][5:]))), 'item',
                                 ox + b['x'], oy + b['y'], A.hidden_props(b, it)))

        settings = {
            'can_bike': bool(fm.json.get('allow_cycling')),
            'can_escape': bool(fm.json.get('allow_escaping')),
            'can_run': bool(fm.json.get('allow_running')),
            'can_see': not fm.json.get('requires_flash'),
        }
        if n in X.HAUNTED:
            settings['ghosts'] = True
        if n in X.FOGGY:
            settings['weather_type'] = 'fog'
        entry = wild.get(fm.const)
        if entry:
            has_grass = any(fm.behavior(x, y) == F.MB_TALL_GRASS for y in range(fm.h) for x in range(fm.w))
            land_slot = 'grass' if has_grass else 'cave'
            settings['encounter-table'] = encounter_table(entry, rates, land_slot)
            for field, key in (('land_mons', 'encounter-rate'), ('water_mons', 'surf-encounter-rate')):
                if field in entry:
                    settings[key] = entry[field]['encounter_rate']
            if 'TANOBY_RUINS_' in fm.const:
                settings['encounter-flag'] = 'tanoby_unlocked'  # Unown only once the Tanoby Key is solved
            if 'land_mons' in entry and not has_grass:
                settings['isCave'] = True
            if 'land_mons' in entry and has_grass:
                for z in grass_zone_objects(fm, loc, entry['map'][4:], nxt):
                    z['x'] += ox * TS
                    z['y'] += oy * TS
                    inter.append(z)
        if n in HOSTED:
            # The location keeps its other settings; the ones made here are replaced.
            lo = hosts[n]
            ms = next((p for p in lo.setdefault('properties', []) if p['name'] == 'map-settings'), None)
            if ms is None:
                ms = {'name': 'map-settings', 'propertytype': 'map-settings', 'type': 'class', 'value': {}}
                lo['properties'].insert(0, ms)
            for k in ('encounter-table', 'encounter-rate', 'surf-encounter-rate', 'encounter-flag', 'isCave'):
                ms['value'].pop(k, None)
            ms['value'].update(settings)
            continue
        lo = obj(nxt(), loc, 'location', ox, oy, {}, fm.w, fm.h)
        lo['properties'].insert(0, {'name': 'map-settings', 'propertytype': 'map-settings',
                                    'type': 'class', 'value': settings})
        layer(m, 'maps')['objects'].append(lo)

    for n in Y.SLOPES:
        off = outdoor.offset(n)
        for name, otype, x, y, w, h, p in Y.slopes(n, d.load_map(n)):
            layer(outdoor_master, 'interactions')['objects'].append(
                obj(out_id(), name, otype, off[0] + x, off[1] + y, p, w, h))
    for n, placed in ((N.MAP, N.objects(N.MAP, d.load_map(N.MAP))), *((n, S.objects(n, d.load_map(n), scripts)) for n in S.OUTDOOR_MAPS),
                      *((n, frlg_tutors.objects(n, d.load_map(n), scripts.text)) for n in frlg_tutors.OUTDOOR_MAPS),
                      (frlg_cerulean.MAP, frlg_cerulean.objects(scripts.text)), (S.PORT, V.dock()), (U.MAP, U.objects(scripts.text)), ('CinnabarIsland', I.cinnabar(story)), ('PalletTown', I.pallet(story))):
        off = outdoor.offset(n)
        for name, otype, x, y, w, h, p in placed:
            only_if = p.pop('only_if', None)
            o = obj(out_id(), name, otype, off[0] + x, off[1] + y, p, w, h)
            if only_if:
                o['properties'].append({'name': 'only_if', 'propertytype': 'only-if', 'type': 'class', 'value': only_if})
            layer(outdoor_master, 'interactions')['objects'].append(o)

    lab = next(o for o in layer(masters['inside'], 'maps')['objects'] if o['name'] == 'ProfLab')
    for name, otype, x, y, w, h, p in I.lab(story):
        only_if = p.pop('only_if', None)
        o = obj(ids['inside'](), name, otype, int(lab['x']) // TS + x, int(lab['y']) // TS + y, p, w, h)
        if only_if:
            o['properties'].append({'name': 'only_if', 'propertytype': 'only-if', 'type': 'class', 'value': only_if})
        layer(masters['inside'], 'interactions')['objects'].append(o)

    ev = Events(d, extra)
    ev.story = I.placed(fmaps, story)
    for n in names:
        fm = fmaps[n]
        ox, oy = places[n]
        ev.place(n, masters[which[n]], ids[which[n]], ox, oy, fm.json, fm.w, fm.h, loc_name(n), True)
    for n in sorted(outdoor.locs):
        if n in outdoor_names and n not in V.FRAMES and (pathlib.Path(d.root) / 'data' / 'maps' / n / 'map.json').exists():
            off = outdoor.offset(n)
            if off:
                fm = d.load_map(n)
                ev.place(n, outdoor_master, out_id, off[0], off[1], fm.json, fm.w, fm.h, n, False)
    for n, (key, lname, (dx, dy)) in HAND_EVENTS.items():
        lo = next((o for o in layer(masters[key], 'maps')['objects'] if o['name'] == lname), None)
        if lo is None:
            print(f'  {n}: no location {lname} in {key}, events skipped')
            continue
        fm = d.load_map(n)
        ev.place(n, masters[key], ids[key], int(lo['x']) // TS + dx, int(lo['y']) // TS + dy,
                 fm.json, fm.w, fm.h, lname, False)
    for n, (key, lname, (dx, dy), variant) in VARIANT_EVENTS.items():
        lo = next((o for o in layer(masters[key], 'maps')['objects'] if o['name'] == lname), None)
        if lo is None:
            print(f'  {n}: no location {lname} in {key}, events skipped')
            continue
        fm = d.load_map(n)
        ev.place(n, masters[key], ids[key], int(lo['x']) // TS + dx, int(lo['y']) // TS + dy,
                 fm.json, fm.w, fm.h, lname + variant_name(variant), False, variant)
    ev.report()

    print('\nTiles:', {k: dict(c.stats) for k, c in cats.items()}, f'— {extra.added} new {EXTRA_NAME} tiles '
          f'({len(extra.tiles)} total)')
    if unresolved:
        print(f'\n{len(unresolved)} warp(s) not fully resolved:')
        for u in unresolved:
            print('  ' + u)

    if kept:
        print(f'\n{len(kept)} outdoor door(s) already had a hand-made warp, left as is:')
        for k in sorted(kept):
            print('  ' + k)
    if args.dry_run:
        print('\n--dry-run: nothing written')
        return
    extra.save()
    # The FRLG water matches a still frame of the animated water tile; the map build swaps
    # those for the animated tile in the master, so do it here too and a rerun changes nothing.
    for path, data in ((INSIDE_MASTER, masters['inside']), (DUNGEON_MASTER, masters['dungeons']), (OUTDOOR_MASTER, outdoor_master)):
        lib.animate_water_layer(data, path)
    for data in masters.values():
        tiled_layout(data)
    for path, data in ((INSIDE_MASTER, masters['inside']), (DUNGEON_MASTER, masters['dungeons']),
                       (OUTDOOR_MASTER, outdoor_master)):
        bak = path.with_name(path.name + '.bak-frlg')
        if not bak.exists():
            shutil.copy2(path, bak)
        tiled_json.write(path, data)  # Tiled's own layout, so the diff is only what changed
        print(f'wrote {path.name}')
    for key, raw in gid_maps.items():
        if raw is not None:
            GID_MAPS[key].write_text(json.dumps(raw, indent=2))   # the stage's own layout
            print(f'wrote {GID_MAPS[key].name}')


if __name__ == '__main__':
    main()
