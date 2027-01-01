"""
Who comes out at night in Kanto's grass, from pokecrystal's data/wild/kanto_grass.asm: writes a `grass-night` slot into
each route's encounter table in kanto.json (docs/world-editor.md, "Day and night"). FireRed has no time of day, so
they only show with the game rule `timeEncounters` on.

Species and rates are Crystal's. Levels are FireRed's: a Pokémon the route has by day too keeps its own range there,
any other gets the whole grass's; one too low for its evolution is the stage before (EVOLVES).

    python3 crystal_night.py          # from worlds/kanto/master/maps; then worlds/_mapbuild/update_maps.py kanto
    python3 crystal_night.py --list   # says what it would write
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
MASTER = os.path.join(HERE, 'kanto.json')
CRYSTAL = os.path.join(HERE, '../../../../decomps/pokecrystal-master/data/wild/kanto_grass.asm')
SLOT_RATES = (30, 30, 20, 10, 5, 4, 1)
# FireRed's name for a route Crystal names otherwise.
SAME = {'ROUTE_10': 'ROUTE_10_NORTH', 'ROUTE_21_NORTH': 'ROUTE_21', 'ROUTE_21_SOUTH': 'ROUTE_21'}
# Species: the stage before it and the level it comes from that at.
EVOLVES = {
    'noctowl': ('hoothoot', 20), 'raticate': ('rattata', 20), 'gloom': ('oddish', 21), 'venomoth': ('venonat', 31),
    'ariados': ('spinarak', 22), 'quagsire': ('wooper', 20), 'golbat': ('zubat', 22), 'haunter': ('gastly', 25),
    'persian': ('meowth', 28), 'furret': ('sentret', 15), 'arbok': ('ekans', 22), 'fearow': ('spearow', 20),
    'pidgeotto': ('pidgey', 18), 'weepinbell': ('bellsprout', 21), 'magneton': ('magnemite', 30),
    'marowak': ('cubone', 28), 'poliwhirl': ('poliwag', 25), 'sandslash': ('sandshrew', 22),
    'graveler': ('geodude', 25), 'machoke': ('machop', 28), 'kadabra': ('abra', 16), 'muk': ('grimer', 38),
    'weezing': ('koffing', 35), 'ursaring': ('teddiursa', 30), 'donphan': ('phanpy', 25), 'dodrio': ('doduo', 31),
    'rapidash': ('ponyta', 40), 'slowbro': ('slowpoke', 37), 'parasect': ('paras', 24),
}


def crystal_nights():
    """{route: [(species, percent)]}, a species once."""
    nights, route, part = {}, None, None
    for line in open(CRYSTAL, encoding='utf-8'):
        if m := re.match(r'\s*def_grass_wildmons (\w+)', line):
            route, slot = m[1], 0
        elif m := re.match(r'\s*; (morn|day|nite)', line):
            part, slot = m[1], 0
        elif (m := re.match(r'\s*db \d+, (\w+)', line)) and part == 'nite':
            mons = nights.setdefault(route, {})
            name = m[1].lower().replace('_', '-')
            mons[name] = mons.get(name, 0) + SLOT_RATES[slot]
            slot += 1
    return nights


def night_of(day, night):
    """The night's entries, `day` the route's own."""
    ranges = {}
    for e in (x['value'] for x in day):
        lo, hi = ranges.get(e['species'], (100, 1))
        ranges[e['species']] = (min(lo, e['level-range-min']), max(hi, e['level-range-max']))
    whole = (min(r[0] for r in ranges.values()), max(r[1] for r in ranges.values()))
    out = {}
    for name, rate in night.items():
        while name in EVOLVES and name not in ranges and whole[1] < EVOLVES[name][1]:
            name = EVOLVES[name][0]
        lo, hi = ranges.get(name, whole)
        if name in EVOLVES and name not in ranges:
            lo = max(lo, EVOLVES[name][1])
        out[name] = (lo, hi, out.get(name, (0, 0, 0))[2] + rate)
    return [{'level-range-max': hi, 'level-range-min': lo, 'rarity': rate, 'species': name}
            for name, (lo, hi, rate) in out.items()]


def table_at(text, start):
    """The `"value": {…}` of the encounterTable whose propertytype is at `start`: (its `{`, its JSON)."""
    brace = text.index('{', text.index('"value"', start))
    return brace, json.JSONDecoder().raw_decode(text, brace)


def main():
    text = open(MASTER, encoding='utf-8', newline='').read()
    nights, out, at = crystal_nights(), [], 0
    eol = '\r\n' if '\r\n' in text else '\n'
    for m in re.finditer(r'"propertytype":"encounterTable"', text):
        brace, (table, end) = table_at(text, m.start())
        night = nights.get(SAME.get(table.get('name'), table.get('name')))
        if not night or not table.get('grass'):
            continue
        entries = night_of(table['grass'], night)
        if '--list' in sys.argv:
            print(table['name'], ', '.join(f"{e['species']} {e['rarity']}% L{e['level-range-min']}-{e['level-range-max']}" for e in entries))
            continue
        if 'grass-night' in table:
            sys.exit(f"{table['name']} has a grass-night slot already")
        key = text.index('"grass":[', brace, end)
        pad = ' ' * 41
        rows = f', {eol}{pad}        '.join(
            json.dumps({'propertytype': 'encounter-pokemon', 'type': 'class', 'value': e}, separators=(',', ':')) for e in entries)
        out += [text[at:key], f'"grass-night":[{eol}{pad}        {rows}],{eol}{pad}']
        at = key
    if '--list' not in sys.argv:
        text = ''.join(out) + text[at:]
        json.loads(text)
        open(MASTER, 'w', encoding='utf-8', newline='').write(text)


main()
