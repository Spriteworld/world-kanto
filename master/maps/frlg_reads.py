#!/usr/bin/env python3
"""What A reads off the scenery: FireRed's shelves, machines, TVs, town maps and shop signs.

FRLG gives a line to a metatile behaviour (GetInteractedMetatileScript, field_control_avatar.c); here it's `sw_read` on
the tiles drawn there, whose value is the line's key in character's src/data/tileText.js or Kanto's tileText.js. A tile
gets the behaviour most of its cells have. The cells that leaves without their line get a `sign` with it
(`<Location>Read<n>`).

The PCs of FRLG's own (MB_PC) that no computer of ours stands on get one: `<Location>PC`, the storage system.

It also gives the masters' `sign` objects FRLG's `player-facing`, the way the player must face to read them, and
`walk-into` where they are signposts (MB_SIGNPOST), which walking into reads: outdoors, by the signposts' tiles.

Rewriting frlg_extra drops the tags: run this again after build_kanto_frlg.py, whose builds never look at `sw_read`.

    python3 worlds/kanto/master/maps/frlg_reads.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import bisect
import collections
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
TS = 32

# Metatile behaviour -> (key, its text in data/text/flavor_text.inc). FRLG has lines for windows too, but never
# shows them.
READS = {
    0x81: ('bookshelf', 'Bookshelf'), 0x82: ('mart_shelf', 'PokeMartShelf'),
    0x85: ('town_map', 'ATownMap'), 0x86: ('tv', 'PlayerFacingTVScreen'),
    0x89: ('cabinet', 'DishesPlatesNeatlyLinedUp'), 0x8A: ('kitchen', 'Kitchen'), 0x8B: ('dresser', 'Dresser'),
    0x8C: ('snacks', 'Snacks'), 0x90: ('food', 'Food'), 0x91: ('indigo_goal', 'Indigo_UltimateGoal'),
    0x92: ('indigo_authority', 'Indigo_HighestAuthority'), 0x93: ('blueprints', 'Blueprints'),
    0x94: ('painting', 'Painting'), 0x95: ('power_plant_machine', 'PowerPlantMachine'),
    0x96: ('telephone', 'Telephone'), 0x97: ('computer', 'Computer'), 0x98: ('poster', 'AdvertisingPoster'),
    0x99: ('tasty_food', 'TastyFood'), 0x9A: ('trash_bin', 'TrashBin'), 0x9B: ('cup', 'Cup'),
    0x9E: ('blinking_lights', 'BlinkingLights'), 0x9F: ('tools', 'NeatlyLinedUpTools'),
    0xA0: ('machine', 'ImpressiveMachine'), 0xA1: ('video_game', 'VideoGame'), 0xA2: ('burglary', 'Burglary'),
}

# The outdoor master is drawn by hand: its buildings' signs, by tile (beside the doors in frlg_warps.py's DOOR_TILES).
OUTDOOR = {704: 'mart_sign', 705: 'mart_sign', 784: 'center_sign', 785: 'center_sign'}


MB_SIGNPOST = 0x84
MB_PC = 0x83
# The outdoor tilesets' signposts: towns', wooden, gyms', TRAINER TIPS', and the two of outside.
SIGNPOSTS = {('gen3_outside', t) for t in (52, 549, 2065, 6070)} | {('outside', t) for t in (682, 683)}


def tag(path, reads):
    """Set `sw_read` on tiles of a tileset, keeping the file's own layout."""
    with open(path, newline='') as f:
        text = old = f.read()
    for i, key in sorted(reads.items()):
        m = re.search(rf'"id": ?{i},\s*"properties": ?\[(.*?\}})\s*\]', text, re.S)
        if not m or '"id"' in m[1]:
            sys.exit(f'{path.name}: tile {i} has no properties')
        had = re.search(r'"name": ?"sw_read",\s*"type": ?"string",\s*"value": ?"([^"]*)"', m[1])
        if had:
            text = text[:m.start(1) + had.start(1)] + key + text[m.start(1) + had.end(1):]
            continue
        new = re.search(r'\s*\{[^{]*$', m[1])[0]      # a copy of its last property
        new = re.sub(r'("name": ?)"[^"]*"', r'\1"sw_read"', new)
        new = re.sub(r'("type": ?)"[^"]*"', r'\1"string"', new)
        new = re.sub(r'("value": ?)(?:"[^"]*"|\w+)', rf'\1"{key}"', new)
        text = text[:m.end(1)] + ',' + new + text[m.end(1):]
    if text != old:
        with open(path, 'w', newline='') as f:
            f.write(text)
    print(path.name, len(reads), 'tiles', 'written' if text != old else 'unchanged')


def texts(d):
    """Each read's line as the maps' texts write it."""
    src = (d.root / 'data/text/flavor_text.inc').read_text(encoding='utf-8')
    out = {}
    for key, label in READS.values():
        block = re.search(rf'^Text_{label}::\n((?:\s*\.string ".*"\n)+)', src, re.M)[1]
        t = ''.join(re.findall(r'"(.*)"', block)).rstrip('$')
        out[key] = t.replace('\\p', '\n\n').replace('\\n', '\n').replace('é', '{e}').replace('…', '...')
    return out


def tiles_at(m, ts, x, y):
    for l in m.data['layers']:
        if l['type'] == 'tilelayer':
            g = l['data'][y * m.data['width'] + x] & 0x1FFFFFFF
            if g:
                i = bisect.bisect_right(ts, (g, '~')) - 1
                yield ts[i][1], g - ts[i][0]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    names, _ = B.select_maps(d)
    masters = [P.MasterText(p) for p in (B.INSIDE_MASTER, B.DUNGEON_MASTER)]
    line = texts(d)

    cells, use = [], collections.defaultdict(collections.Counter)
    for n in names:
        loc, fm = P.loc_name(n), d.load_map(n)
        m = next((m for m in masters if m.location(loc)), None)
        if not m or not any(o['name'].startswith(f'{loc}Warp') for l in m.data['layers'] for o in l.get('objects', [])):
            continue
        ox, oy = P.offset(m, loc, fm)
        ts = sorted((t['firstgid'], pathlib.Path(t['source']).stem) for t in m.data['tilesets'])
        for y in range(fm.h):
            for x in range(fm.w):
                if fm.behavior(x, y) == MB_PC and not any(
                        o['type'] != 'location' and (o['x'] // TS, o['y'] // TS) == (ox + x, oy + y)
                        for l in m.data['layers'] for o in l.get('objects', [])):
                    m.put(f'{loc}PC', 'pokecenterComputer', ox + x, oy + y, 1, 1, {})
                    print(f'{loc}PC added')
                key = READS.get(fm.behavior(x, y), (None,))[0]
                tiles = list(tiles_at(m, ts, ox + x, oy + y))
                for t in tiles:
                    use[t][key] += 1
                if key:
                    cells.append((m, loc, ox + x, oy + y, key, tiles))
        for l in m.data['layers']:
            for o in l.get('objects', []):
                if o['type'] == 'sign':
                    b = next((b for b in fm.json['bg_events'] if b['type'] == 'sign'
                              and (ox + b['x'], oy + b['y']) == (o['x'] // TS, o['y'] // TS)), None)
                    if b:
                        m.add_props(o['name'], E.player_facing(b['player_facing_dir']))
                        if fm.behavior(b['x'], b['y']) == MB_SIGNPOST:
                            m.add_props(o['name'], {'walk-into': True})

    most = {t: c.most_common(1)[0][0] for t, c in use.items()}
    reads, missed = collections.defaultdict(dict), []
    for m, loc, x, y, key, tiles in cells:
        # The one on top is what the player sees.
        t = next((t for t in reversed(tiles) if most[t] == key), None)
        if t:
            reads[t[0]][t[1]] = key
    for m, loc, x, y, key, tiles in cells:
        got = next((reads[s][i] for s, i in reversed(tiles) if i in reads[s]), None)
        if got != key:
            missed.append((m, loc, x, y, key))
    reads['gen3_outside'].update(OUTDOOR)
    for name, ids in reads.items():
        tag(B.lib.resolve_tileset_json(name), ids)

    masters.append(P.MasterText(HERE / 'kanto.json'))
    for m in masters:
        ts = sorted((t['firstgid'], pathlib.Path(t['source']).stem) for t in m.data['tilesets'])
        for o in (o for l in m.data['layers'] for o in l.get('objects', []) if o['type'] == 'sign'):
            if SIGNPOSTS & set(tiles_at(m, ts, int(o['x'] // TS), int(o['y'] // TS))):
                m.add_props(o['name'], {'walk-into': True})

    count = collections.Counter()
    for m, loc, x, y, key in missed:
        # Something already there (a sign or script of its own) is what A finds.
        if any(o['type'] != 'location' and o['x'] // TS == x and o['y'] // TS == y and not o['name'].startswith(f'{loc}Read')
               for l in m.data['layers'] for o in l.get('objects', [])):
            continue
        count[loc] += 1
        m.put(f'{loc}Read{count[loc]}', 'sign', x, y, 1, 1, {'text': line[key]})
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')
    print(len(cells), 'cells,', dict(count), 'as signs')


if __name__ == '__main__':
    main()
