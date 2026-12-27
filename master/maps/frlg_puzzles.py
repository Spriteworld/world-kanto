#!/usr/bin/env python3
"""
FRLG's HM obstacles: ROCK SMASH's rocks, waterfalls, and the boulder puzzles, which are Victory Road's floor switches and Seafoam Islands' holes and currents,
and the warps you fall down.

The scripts that run them in pokefirered (data/maps/{VictoryRoad_*,SeafoamIslands_*}/scripts.inc)
become map objects here: strengthBoulder, boulderSwitch, rockBarrier, waterCurrent, rockSmash and waterfall (see
docs/map_building.md), `fall` on a warp and `surf` on a warpLocation. All coordinates are FRLG's.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put the puzzles into the
masters as they are, without rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_puzzles.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
TS = 32

B3F_STOPPED = 'seafoam_b2f_boulder_1_fell,seafoam_b2f_boulder_2_fell'
B4F_STOPPED = 'seafoam_b3f_boulder_1_fell,seafoam_b3f_boulder_2_fell'


def _b(x, y, fell=None, after=None):
    """A boulder: the flag its fall sets, and the flag of the fall that puts it here."""
    return {'x': x, 'y': y, 'fell': fell, 'after': after}


BOULDERS = {
    'VictoryRoad_1F': [_b(7, 18), _b(4, 12), _b(16, 3)],
    'VictoryRoad_2F': [_b(8, 7), _b(6, 17), _b(33, 19, after='victory_road_3f_boulder_fell')],
    'VictoryRoad_3F': [_b(19, 15), _b(33, 18, 'victory_road_3f_boulder_fell'), _b(35, 13), _b(32, 5)],
    'SeafoamIslands_1F': [_b(22, 12, 'seafoam_1f_boulder_1_fell'), _b(32, 9, 'seafoam_1f_boulder_2_fell')],
    'SeafoamIslands_B1F': [_b(22, 8, 'seafoam_b1f_boulder_1_fell', 'seafoam_1f_boulder_1_fell'),
                           _b(30, 8, 'seafoam_b1f_boulder_2_fell', 'seafoam_1f_boulder_2_fell')],
    'SeafoamIslands_B2F': [_b(22, 8, 'seafoam_b2f_boulder_1_fell', 'seafoam_b1f_boulder_1_fell'),
                           _b(30, 8, 'seafoam_b2f_boulder_2_fell', 'seafoam_b1f_boulder_2_fell')],
    'SeafoamIslands_B3F': [_b(23, 8, after='seafoam_b2f_boulder_1_fell'), _b(24, 8, after='seafoam_b2f_boulder_2_fell'),
                           _b(12, 16, 'seafoam_b3f_boulder_2_fell'), _b(13, 16), _b(9, 16),
                           _b(6, 17, 'seafoam_b3f_boulder_1_fell')],
    'SeafoamIslands_B4F': [_b(8, 18, after='seafoam_b3f_boulder_1_fell'), _b(9, 18, after='seafoam_b3f_boulder_2_fell')],
}

ROCKS = {   # OBJ_EVENT_GFX_ROCK_SMASH_ROCK
    'CeruleanCave_1F': [(7, 21), (13, 21), (5, 20), (14, 20), (11, 21), (9, 18)],
    'CeruleanCave_2F': [(33, 10), (33, 9), (25, 11), (28, 20), (30, 20), (9, 13), (23, 16), (13, 6), (4, 12), (10, 20)],
    'CeruleanCave_B1F': [(37, 1), (38, 2), (35, 1), (37, 4), (35, 5), (2, 2), (4, 1), (6, 1), (3, 4)],
    'RockTunnel_B1F': [(1, 20), (1, 22), (4, 23), (2, 23), (39, 26), (42, 26), (43, 28), (45, 30), (45, 33), (25, 1),
                       (27, 4), (23, 2), (26, 2), (24, 7), (27, 6)],
}
WATERFALLS = ('SeafoamIslands_B3F',)

# (switch, top of its two-tile barrier, flag)
SWITCHES = {
    'VictoryRoad_1F': [((20, 16), (12, 14), 'victory_road_1f_switch')],
    'VictoryRoad_2F': [((2, 19), (13, 10), 'victory_road_2f_switch_1'),
                       ((14, 19), (33, 16), 'victory_road_2f_switch_2')],
    'VictoryRoad_3F': [((7, 7), (12, 12), 'victory_road_3f_switch')],
}
# Victory Road's rock barrier, top and bottom.
BARRIER_METATILES = (0x307, 0x317)

STOPPED_BY = {'SeafoamIslands_B3F': B3F_STOPPED, 'SeafoamIslands_B4F': B4F_STOPPED}

CURRENTS = {0x50: 'right', 0x51: 'left', 0x52: 'up', 0x53: 'down'}   # MB_*WARD_CURRENT
MB_FAST_WATER = 0x11
MB_WATERFALL = 0x13
MB_COUNTER = 0x80
MB_FALL_WARP = 0x66

# B3F's current runs off its south edge into B4F (a warp to 27,21, still surfing).
EDGE_WARPS = {'SeafoamIslands_B3F': [((25, 18), 2, 'SeafoamIslands_B4F', 'Current')]}
EDGE_LANDINGS = {'SeafoamIslands_B4F': [('Current', (27, 21), 'up')]}


def loc_name(n):
    import build_kanto_frlg as B
    return B.loc_name(n)


# ── What a map gets ────────────────────────────────────────────────────────

def _rects(cells):
    """Cover a set of tiles with rectangles: [(x, y, w, h)]."""
    left, out = set(cells), []
    while left:
        x, y = min(left, key=lambda c: (c[1], c[0]))
        w = 1
        while (x + w, y) in left:
            w += 1
        h = 1
        while all((x + i, y + h) in left for i in range(w)):
            h += 1
        left -= {(x + i, y + j) for i in range(w) for j in range(h)}
        out.append((x, y, w, h))
    return out


def objects(d, n, fm):
    """[(name, type, x, y, w, h, props)] of the puzzle objects of FRLG map `n`, in `fm`'s tiles
    (build_kanto_frlg.py pads some maps)."""
    loc, out = loc_name(n), []
    px, py = fm.pad
    for i, b in enumerate(BOULDERS.get(n, []), 1):
        p = {}
        if b['fell']:
            p['fall-flag'] = b['fell']
        if b['after']:
            p['only_if'] = {'comparison': 'eq', 'key': b['after'], 'type': 'flag',
                            'value': [{'type': 'string', 'value': 'true'}]}
        out.append((f'{loc}Boulder{i}', 'strengthBoulder', px + b['x'], py + b['y'], 1, 1, p))
    for i, (x, y) in enumerate(ROCKS.get(n, []), 1):
        out.append((f'{loc}Rock{i}', 'rockSmash', px + x, py + y, 1, 1, {}))
    for i, (x, y, w, h) in enumerate(_rects(waterfall(n, fm)), 1):
        out.append((f'{loc}Waterfall{i}', 'waterfall', x, y, w, h, {}))
    for i, (sw, bar, flag) in enumerate(SWITCHES.get(n, []), 1):
        out.append((f'{loc}Switch{i}', 'boulderSwitch', px + sw[0], py + sw[1], 1, 1, {'flag': flag}))
        out.append((f'{loc}Barrier{i}', 'rockBarrier', px + bar[0], py + bar[1], 1, 2, {'flag': flag}))

    for i, (x, y, w, h) in enumerate(_rects(counters(fm)), 1):
        out.append((f'{loc}Counter{i}', 'counter', x, y, w, h, {}))

    if n in STOPPED_BY:
        # Tiles that still flow in the CURRENT_STOPPED layout never stop.
        lay = d.layouts()[fm.json['layout'] + '_CURRENT_STOPPED']
        still = _behaviors(d, lay)
        groups = {}
        for y in range(fm.h):
            for x in range(fm.w):
                b = fm.behavior(x, y)
                if b in CURRENTS or b == MB_FAST_WATER:
                    groups.setdefault((b, still[(y - py) * lay['width'] + x - px] != b), set()).add((x, y))
        i = 0
        for (b, stops), cells in sorted(groups.items()):
            for x, y, w, h in _rects(cells):
                i += 1
                p = {'no_surf': True} if b == MB_FAST_WATER else {'direction': CURRENTS[b]}
                if stops:
                    p['stopped_by'] = STOPPED_BY[n]
                out.append((f'{loc}Current{i}', 'waterCurrent', x, y, w, h, p))
    for (x, y), w, dest, name in EDGE_WARPS.get(n, []):
        for i in range(w):
            out.append((f'{loc}{name}Warp{i}', 'warp', px + x + i, py + y, 1, 1,
                        {'warp': 'Kanto' + loc_name(dest), 'warp-location': loc_name(dest) + name}))
    for name, (x, y), face in EDGE_LANDINGS.get(n, []):
        out.append((loc + name, 'warpLocation', px + x, py + y, 1, 1, {'surf': True, 'warp-dir': face}))
    return out


def waterfall(n, fm):
    """The waterfall tiles of FRLG map `n`, in `fm`'s tiles."""
    if n not in WATERFALLS:
        return set()
    return {(x, y) for y in range(fm.h) for x in range(fm.w) if fm.behavior(x, y) == MB_WATERFALL}


def counters(fm):
    """The counters people are talked to across."""
    return {(x, y) for y in range(fm.h) for x in range(fm.w) if fm.behavior(x, y) == MB_COUNTER}


def _behaviors(d, lay):
    import struct
    import frlg_decomp as F
    pair = d.pair(lay['primary_tileset'], lay['secondary_tileset'])
    raw = (d.root / lay['blockdata_filepath']).read_bytes()
    return [F.behavior(pair.attr(v & 0x3FF)) for v in struct.unpack(f'<{len(raw) // 2}H', raw)]


def falls(d, names):
    """The falls between these maps: ({(map, warp index)} you fall down, {(map, warp index): lands in water}).
    A warp fallen to is only a landing: nothing goes back up from there."""
    const = {d.map_json(n)['id']: n for n in names}
    down, land = set(), {}
    for n in names:
        fm = d.load_map(n)
        for i, w in enumerate(fm.json.get('warp_events', [])):
            if fm.behavior(w['x'], w['y']) != MB_FALL_WARP or w['dest_map'] not in const:
                continue
            down.add((n, i))
            t, ti = const[w['dest_map']], int(w['dest_warp_id'])
            tm = d.load_map(t)
            tw = tm.json['warp_events'][ti]
            if tm.behavior(tw['x'], tw['y']) != MB_FALL_WARP:
                land[(t, ti)] = _is_water(tm.behavior(tw['x'], tw['y']))
    return down, land


def _is_water(b):
    import frlg_decomp as F
    return b in F.WATER_BEHAVIORS


def barrier_gids(cat, pair):
    """The gids of the rock barrier's top and bottom tile, added to frlg_extra when new."""
    import build_kanto_frlg as B
    want = {'ge_collide': True}
    return [cat.get(B.key16(pair.render(m, (0, 1), backdrop=True)), want, lambda p: p == want)
            for m in BARRIER_METATILES]


# ── Patching the masters ───────────────────────────────────────────────────

class MasterText:
    """A Tiled master edited as text, and saved in Tiled's layout, so everything else in it stays byte for byte."""

    def __init__(self, path):
        import json
        self.path = path
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        self.before = raw
        self.text = raw.replace('\r\n', '\n')
        self.data = json.loads(raw)

    def location(self, name):
        for l in self.data['layers']:
            if l['name'] == 'maps':
                for o in l['objects']:
                    if o['name'] == name:
                        return int(o['x']) // TS, int(o['y']) // TS
        return None

    def _span(self, name):
        i = self.text.find(f'\n                 "name":"{name}",\n')
        if i < 0:
            return None
        a = self.text.rindex('\n                {\n', 0, i + 1) + 1
        b = self.text.index('\n                }', i) + len('\n                }')
        return a, b

    def _id(self, a, b):
        return int(re.search(r'"id":(\d+)', self.text[a:b])[1])

    def put(self, name, otype, x, y, w, h, props, gen=True, layer='interactions'):
        """Add an object to `layer`, or bring the one of that name up to date (it keeps its id)."""
        span = self._span(name)
        if span:
            self.text = self.text[:span[0]] + _object(self._id(*span), name, otype, x, y, w, h, props, gen) + self.text[span[1]:]
            return
        m = re.search(r'"nextobjectid":(\d+)', self.text)
        oid = int(m[1])
        self.text = self.text[:m.start(1)] + str(oid + 1) + self.text[m.end(1):]
        end = self._objects_end(layer)
        self.text = self.text[:end] + ', \n' + _object(oid, name, otype, x, y, w, h, props, gen) + self.text[end:]

    def add_props(self, name, props):
        """Give an object that is there the properties of `props` it doesn't have, in their alphabetical place."""
        a, b = self._span(name)
        text = self.text[a:b]
        head = '                        {\n                         "name":"'
        for k, v in props.items():
            names = [(m.start(), m[1]) for m in re.finditer(re.escape(head) + '([^"]*)"', text)]
            if any(n == k for _, n in names):
                continue
            new = _object(0, '', '', 0, 0, 1, 1, {k: v}, False)
            new = new[new.index('"properties":[\n') + len('"properties":[\n'):new.index('],\n                 "rotation"')]
            after = next((i for i, n in names if n > k), None)
            if after is None:
                end = text.index('],\n                 "rotation"')
                text = text[:end] + ', \n' + new + text[end:]
            else:
                text = text[:after] + new + ', \n' + text[after:]
        self.text = self.text[:a] + text + self.text[b:]

    def add_setting(self, name, key, value):
        """Give the `map-settings` of a location a setting it doesn't have, in its alphabetical place."""
        import json
        a, b = self._span(name)
        text = self.text[a:b]
        at = text.index('"name":"map-settings"')
        fields = [(at + m.start(), m[1]) for m in re.finditer(r'\n {29}"([^"]+)":', text[at:])]
        if any(k == key for _, k in fields):
            return
        new = '\n' + ' ' * 29 + f'{json.dumps(key)}:{json.dumps(value)}'
        after = next((i for i, k in fields if k > key), None)
        if after is None:
            end = text.index('\n                            }', fields[-1][0])
            text = text[:end] + ',' + new + text[end:]
        else:
            text = text[:after] + new + ',' + text[after:]
        self.text = self.text[:a] + text + self.text[b:]

    def drop(self, name):
        span = self._span(name)
        if not span:
            return
        a, b = span
        if self.text.startswith(', \n', b):
            b += 3
        elif self.text.endswith(', \n', 0, a):
            a -= 3
        self.text = self.text[:a] + self.text[b:]

    def _objects_end(self, lname):
        """End of the last object of an object layer (its name comes before its objects)."""
        i = self.text.index(f'\n         "name":"{lname}",\n')
        a = self.text.rindex('\n        {\n', 0, i + 1)
        b = self.text.index('\n        }', i)
        return self.text.index('\n                }]', a, b) + len('\n                }')

    def gid(self, lname, x, y):
        """A tile as the file had it when it was read."""
        layer = next(l for l in self.data['layers'] if l['name'] == lname)
        return layer['data'][y * self.data['width'] + x]

    def tile(self, lname, x, y, gid):
        i = self.text.index(f'\n         "name":"{lname}",\n')
        a = self.text.rindex('"data":[', 0, i)
        nums = re.compile(r'\d+')
        pos = a
        for _ in range(y * self.data['width'] + x + 1):
            m = nums.search(self.text, pos)
            pos = m.end()
        self.text = self.text[:m.start()] + str(gid) + self.text[m.end():]

    def save(self):
        import json
        from build_kanto_frlg import tiled_json
        data = json.loads(self.text)
        text = tiled_json.dumps(data, *tiled_json.file_layout(self.path))
        if text == self.before:
            return False
        ids = [o['id'] for l in data['layers'] if l['type'] == 'objectgroup' for o in l['objects']]
        assert len(ids) == len(set(ids)), 'duplicate object ids'
        with open(self.path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        return True


def _script(name, commands):
    """A `script` property, as Tiled writes it (but for a command's own lists, on one line)."""
    import json
    pad = ' ' * 32
    rows = []
    for c in commands:
        vals = ', \n'.join(f'{pad}     "{k}":{json.dumps(v, ensure_ascii=False)}' for k, v in sorted(c['value'].items()))
        rows.append(f'''{pad}{{
{pad} "propertytype":"{c['propertytype']}",
{pad} "type":"class",
{pad} "value":
{pad}    {{
{vals}
{pad}    }}
{pad}}}''')
    return f'''                        {{
                         "name":"{name}",
                         "type":"list",
                         "value":[
''' + ', \n'.join(rows) + ''']
                        }'''


def _object(oid, name, otype, x, y, w, h, props, gen=True):
    """An object as Tiled writes it; `gen` marks it as the build's, to replace on a rebuild."""
    ps = []
    for k, v in sorted({**props, **({'frlg-gen': True} if gen else {})}.items()):
        if isinstance(v, list):
            ps.append(_script(k, v))
            continue
        if isinstance(v, dict):
            vals = ', \n'.join(f'''                                    {{
                                     "type":"{e['type']}",
                                     "value":"{e['value']}"
                                    }}''' for e in v['value'])
            scalars = ''.join(f'                             "{n}":"{v[n]}",\n' for n in ('comparison', 'key', 'type') if n in v)
            ps.append(f'''                        {{
                         "name":"{k}",
                         "propertytype":"only-if",
                         "type":"class",
                         "value":
                            {{
{scalars}                             "value":[
{vals}]
                            }}
                        }}''')
        else:
            t, s = ('bool', str(v).lower()) if isinstance(v, bool) else ('int', v) if isinstance(v, int) else ('string', f'"{v}"')
            ps.append(f'''                        {{
                         "name":"{k}",
                         "type":"{t}",
                         "value":{s}
                        }}''')
    return f'''                {{
                 "height":{h * TS},
                 "id":{oid},
                 "name":"{name}",
                 "opacity":1,
                 "properties":[
''' + ', \n'.join(ps) + f'''],
                 "rotation":0,
                 "type":"{otype}",
                 "visible":true,
                 "width":{w * TS},
                 "x":{x * TS},
                 "y":{y * TS}
                }}'''


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    names, _ = B.select_maps(d)
    masters = [MasterText(B.DUNGEON_MASTER), MasterText(B.INSIDE_MASTER)]
    extra = B.ExtraTileset()
    down, land = falls(d, names)
    touched = sorted({n for n, _ in down} | {n for n, _ in land} | set(BOULDERS) | set(ROCKS) | set(WATERFALLS)
                     | {n for n in names if counters(d.load_map(n))})
    for n in touched:
        loc = loc_name(n)
        m, at = next(((m, m.location(loc)) for m in masters if m.location(loc)), (None, None))
        if m is None:
            print(f'{loc}: not in the masters, skipped')
            continue
        # A master location is padded around FRLG's map; a warp the build placed says by how much.
        fm = d.load_map(n)
        ox, oy = offset(m, loc, fm)
        for i, w in enumerate(fm.json.get('warp_events', [])):
            if (n, i) in down:
                t = next(k for k in names if d.map_json(k)['id'] == w['dest_map'])
                m.put(f'{loc}Warp{i}', 'warp', ox + w['x'], oy + w['y'], 1, 1,
                      {'fall': True, 'warp': 'Kanto' + loc_name(t), 'warp-location': f"{loc_name(t)}W{w['dest_warp_id']}"})
            if (n, i) in land:
                m.drop(f'{loc}Warp{i}')
                m.put(f'{loc}W{i}', 'warpLocation', ox + w['x'], oy + w['y'], 1, 1,
                      {**({'surf': True} if land[(n, i)] else {}), 'warp-dir': 'down'})
        for name, otype, x, y, w, h, props in objects(d, n, fm):
            m.put(name, otype, ox + x, oy + y, w, h, props)
        for x, y in waterfall(n, fm):
            # On the water layer a surfer can go up it. Masters built before WATERFALL have it as floor.
            gid = m.gid('floor', ox + x, oy + y)
            if gid:
                m.tile('water', ox + x, oy + y, gid)
                m.tile('floor', ox + x, oy + y, 0)
        if n in SWITCHES:
            gids = barrier_gids(B.Catalogue(m.data, extra), fm.pair)
            for _, (x, y), _ in SWITCHES[n]:
                for j, gid in enumerate(gids):
                    m.tile('ground', ox + x, oy + y + j, gid)
        print(f'{loc}: done')
    if extra.added:
        extra.save()
        print(f'{extra.added} tiles added to {B.EXTRA_NAME}')
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')


def offset(m, loc, fm):
    """Where FRLG's (0, 0) is in the master, from the warps the build placed."""
    at = {o['name']: (int(o['x']) // TS, int(o['y']) // TS)
          for l in m.data['layers'] if l['type'] == 'objectgroup' for o in l['objects'] if o['type'] == 'warp'}
    votes = {}
    for i, w in enumerate(fm.json['warp_events']):
        p = at.get(f'{loc}Warp{i}')
        if p:
            k = (p[0] - w['x'], p[1] - w['y'])
            votes[k] = votes.get(k, 0) + 1
    return max(votes, key=votes.get)


if __name__ == '__main__':
    main()
