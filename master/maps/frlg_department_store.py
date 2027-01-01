#!/usr/bin/env python3
"""
The clerks of Celadon Department Store: two on the 2nd floor, one on the 4th and two on the 5th. FRLG's scripts are
`pokemart`s, so the event importer can't read them.

They sell FRLG's lists, read from the decomp, but the 4th floor has no RETRO MAIL (we have no mail) and has the LINK
CABLE, which is ours: it evolves the POKéMON that otherwise have to be traded.

It also makes the way off the roof two tiles high, as its door is drawn: FRLG's is the lower tile only.

Run it after build_kanto_frlg.py, or by itself on the master as it is (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_department_store.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))  # by the checkout's path: Python's own entry follows the worlds/ symlink

from frlg_marts import UP_TO_LAVENDER, with_earlier  # noqa: E402
from frlg_sevii import _c  # noqa: E402

STORE = 'CeladonCity_DepartmentStore_'
# Floor → its clerks: our name's end, their script's end in FRLG, and the list they sell.
CLERKS = {
    '2F': [('ClerkItems', 'ClerkItems', 'Items'), ('ClerkTMs', 'ClerkTMs', 'TMs')],
    '4F': [('Clerk', 'Clerk', 'Items')],
    '5F': [('ClerkXItems', 'ClerkXItems', 'XItems'), ('ClerkVitamins', 'ClerkVitamins', 'Vitamins')],
}
LEFT_OUT, OURS = ('ITEM_RETRO_MAIL',), {'4F': ('link_cable',)}


def stock(root, floor, goods):
    """A clerk's item ids: the decomp's list `goods`, less LEFT_OUT, then OURS. The 2nd floor's basics are on top of the earlier marts'."""
    import frlg_events as E
    inc = (pathlib.Path(root) / 'data' / 'maps' / f'{STORE}{floor}' / 'scripts.inc').read_text()
    items = inc.split(f'{STORE}{floor}_{goods}::', 1)[1].split('ITEM_NONE', 1)[0]
    out = [E.item_id(i) for i in re.findall(r'\.2byte (ITEM_\w+)', items) if i not in LEFT_OUT] + list(OURS.get(floor, ()))
    return with_earlier(out, UP_TO_LAVENDER) if (floor, goods) == ('2F', 'Items') else out


def main():
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_puzzles as P
    m, decomp = P.MasterText(B.INSIDE_MASTER), F.Decomp(str(B.DEFAULT_DECOMP))
    for floor, clerks in CLERKS.items():
        fm, loc = decomp.load_map(STORE + floor), P.loc_name(STORE + floor)
        ox, oy = P.offset(m, loc, fm)
        for name, script, goods in clerks:
            at = next(o for o in fm.json['object_events'] if o['script'].endswith(f'_EventScript_{script}'))
            facing = at['movement_type'].rsplit('_', 1)[1].lower()
            m.put(f'{loc}{name}', 'npc', ox + at['x'], oy + at['y'], 1, 1, {
                'overworld-texture': 'clerk', 'facing-direction': facing, 'script-repeatable': True,
                'script': [_c('open_shop', items=','.join(stock(B.DEFAULT_DECOMP, floor, goods)))]})
    fm, loc = decomp.load_map(STORE + 'Roof'), P.loc_name(STORE + 'Roof')
    (ox, oy), way = P.offset(m, loc, fm), fm.json['warp_events'][0]
    m.put(f'{loc}Warp0', 'warp', ox + way['x'], oy + way['y'] - 1, 1, 2, {
        'warp': 'KantoCeladonCityDepartmentStoreF5', 'warp-location': 'CeladonCityDepartmentStoreF5W2',
        'warp-style': 'mat_right'})
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
