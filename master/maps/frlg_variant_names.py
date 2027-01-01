#!/usr/bin/env python3
"""
A name for each town's Pokémon Center and Poké Mart ("Viridian Pokémon Center"), which are one map each, entered with
the town as its variant (docs/map_building.md "Map variants"). The variants are those the doors into them name.

Run it after frlg_shared.py, or by itself on the masters as they are (hand edits stay, and so does a list of variants
that is there already):

    python3 worlds/kanto/master/maps/frlg_variant_names.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))  # by the checkout's path: Python's own entry follows the worlds/ symlink

SHARED = {'PokemonCenter': 'Pokémon Center', 'PokeMart': 'Poké Mart'}
MASTERS = ('kanto.json', 'kanto_inside.json', 'kanto_dungeons.json')
# Variants that aren't just a place's name in lower case.
PLACES = {'mtmoon': 'Mt Moon', 'viridian_oaks_parcel': 'Viridian'}


def place(variant):
    return PLACES.get(variant) or re.sub(r'(?<=[a-z])(\d)', r' \1', variant.replace('_', ' ')).title()


def doors():
    """{shared map: the variants its doors name}"""
    found = {name: set() for name in SHARED}
    for master in MASTERS:
        for layer in json.loads((HERE / master).read_text(encoding='utf-8'))['layers']:
            for o in layer.get('objects', []):
                props = {p['name']: p['value'] for p in o.get('properties', [])}
                name = next((n for n in SHARED if str(props.get('warp', '')).removeprefix('Kanto') == n), None)
                if name and props.get('warp-variant') not in (None, '', 'null'):
                    found[name].add(props['warp-variant'])
    return found


def main():
    import build_kanto_frlg as B
    import frlg_puzzles as P
    m = P.MasterText(B.INSIDE_MASTER)
    for name, variants in doors().items():
        assert variants, f'no door into {name} names a variant'
        m.add_setting(name, 'variants', [
            {'propertytype': 'map-variant', 'type': 'class', 'value': {'name': f'{place(v)} {SHARED[name]}', 'variant': v}}
            for v in sorted(variants)])
        print(name, *sorted(variants))
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
