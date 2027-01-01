#!/usr/bin/env python3
"""
FRLG's lifts: SILPH CO.'s, the CELADON DEPARTMENT STORE's, the ROCKET HIDEOUT's, which needs the LIFT KEY, and
TRAINER TOWER's, which only knows the lobby and the roof.

Each gets an `elevator` object on its panel (docs/map_building.md), whose floors are the maps with a warp into the lift,
and its ways out lead to `_elevator_`, the floor it is at. build_kanto_frlg.py leaves them leading outdoors
(MAP_DYNAMIC), so run this after it; a rerun changes nothing:

    python3 worlds/kanto/master/maps/frlg_lifts.py && python3 worlds/_mapbuild/update_maps.py kanto inside
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent

# FRLG map -> what its panel needs. The hideout's flag, FLAG_CAN_USE_ROCKET_HIDEOUT_LIFT, comes with the key.
ONLY = {'TrainerTower_Elevator': {'TrainerTower_Roof': ('ROOFTOP', 9), 'TrainerTower_Lobby': ('1F', 1)}}    # map → (label, order)
LIFTS = {
    'SilphCo_Elevator': {},
    'CeladonCity_DepartmentStore_Elevator': {},
    'TrainerTower_Elevator': {},
    'RocketHideout_Elevator': {'needs-item': 'lift_key', 'text-locked': 'It appears to need a key.'},
}


def level(label):
    n = int(re.search(r'\d+', label)[0])
    return -n if label[0] == 'B' else n


def floors(d, names, lift):
    """The floors `lift` stops at, the highest first: (its label, where a rider gets out)."""
    import frlg_puzzles as P
    lift_id = d.map_json(lift)['id']
    only, out = ONLY.get(lift), []
    for n in names:
        if only and n not in only:
            continue
        for i, w in enumerate(d.map_json(n).get('warp_events') or []):
            # The hideout's lifts are up to three warps wide; the one with the door is where FRLG lets the player out.
            if w['dest_map'] == lift_id and (d.load_map(n).behavior(w['x'], w['y']) != 0):
                label, order = only[n] if only else (re.search(r'_(B?\d+F)$', n)[1],) * 2
                out.append((order if only else level(order), label, P.loc_name(n), i))
                break
    return [f[1:] for f in sorted(out, key=lambda f: -f[0])]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    names, _ = B.select_maps(d)
    m = P.MasterText(B.INSIDE_MASTER)
    there = {o['name'] for l in m.data['layers'] for o in l.get('objects', [])}
    for n, props in LIFTS.items():
        loc, fm = P.loc_name(n), d.load_map(n)
        ox, oy = P.offset(m, loc, fm)
        stops = floors(d, names, n)
        for label, floor, i in stops:
            assert f'{floor}W{i}' in there, f'{floor}W{i} is not in the master'
        value = [{'propertytype': 'elevator-floor', 'type': 'class',
                  'value': {'label': label, 'warp': f'Kanto{floor}', 'warp-location': f'{floor}W{i}'}}
                 for label, floor, i in stops]
        for i, b in enumerate(b for b in fm.json['bg_events'] if b['type'] == 'sign'):
            m.put(f'{loc}Panel{i or ""}', 'elevator', ox + b['x'], oy + b['y'], 1, 1, {'floors': value, **props})
        for i, w in enumerate(fm.json['warp_events']):
            if f'{loc}Warp{i}' in there:
                m.put(f'{loc}Warp{i}', 'warp', ox + w['x'], oy + w['y'], 1, 1, {'warp': '_elevator_'})
        print(f'{loc}:', ', '.join(f'{label} {floor}W{i}' for label, floor, i in stops))
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
