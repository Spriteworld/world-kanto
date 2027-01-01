#!/usr/bin/env python3
"""
The nurse, the Poké Mart clerk, the guard and the visitors of Indigo Plateau's Pokémon Center, which is a map of its own (the League's entrance)
and not the shared Pokémon Center.

Their FRLG scripts are specials and a `pokemart`, so the event importer can't read them. The nurse gets the shared
center's scripts (frlg_sevii.py `nurse`); the clerk sells FRLG's list, read from the decomp, and what every mart
before it does (frlg_marts.py). The guard stands before the
LEAGUE's door while LORELEI is away: from the National Dex until the SEVII ISLANDS' machine is linked (`sevii_linked`),
which is also when the visitors come.

build_kanto_frlg.py uses this when it builds the map. Run it by itself to put them in the master as it is, without
rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_league.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

import frlg_events
import frlg_league_again
import frlg_marts
import frlg_script
import frlg_sevii as V
from frlg_script import iff, when

HERE = pathlib.Path(__file__).parent
MAP, LOC = 'IndigoPlateau_PokemonCenter_1F', 'IndigoPlateauPokemonCenterF1'
# The issues on the desks of the other centers of their own, there once the League is won.
JOURNALS = {'FiveIsland_PokemonCenter_1F': 'PokemonJournal_Text_SpecialFeatureLorelei',
            'SevenIsland_PokemonCenter_1F': 'PokemonJournal_Text_SpecialFeatureAgatha'}


def stock(root):
    """The clerk's item ids, from the map's scripts.inc."""
    inc = (pathlib.Path(root) / 'data' / 'maps' / MAP / 'scripts.inc').read_text()
    items = inc.split(f'{MAP}_Items::', 1)[1].split('ITEM_NONE', 1)[0]
    return frlg_marts.with_earlier([i.lower() for i in re.findall(r'\.2byte ITEM_(\w+)', items)])


def objects(n, fm, inside, root, k):
    """[(name, type, x, y, w, h, props)] for map `n`, in `fm`'s tiles; `inside`: the master with the Pokémon Center; `k`: the
    frlg_script.Ctx."""
    if n in JOURNALS:
        return frlg_script.journals(k, fm, n.replace('_', ''), JOURNALS[n], when('eq', 'defeated_rival_champion'))
    if n != MAP:
        return []
    at = next(o for o in fm.json['object_events'] if o['graphics_id'].endswith('_CLERK'))
    (px, py), text = fm.pad, k.say(f'{MAP}_Text_')
    away, late = when('eq', 'national_dex'), when('eq', 'sevii_linked')
    guard = {'overworld-texture': 'cooltrainer_f', 'facing-direction': 'down', 'script-repeatable': True}
    luck, shut = text('FaceEliteFourGoodLuck'), text('LoreleiIsAbsentClosedForTimeBeing')
    return [
        (f'{LOC}Guard', 'npc', px + 5, py + 3, 1, 1, {**guard, 'script': [iff('national_dex', [iff('sevii_linked', [luck], [shut])], [luck])]}),
        frlg_script.on_load(f'{LOC}GuardAtDoor', [iff('sevii_linked', [], [
            V._c('warp_npc', character=f'{LOC}Guard', x=px + 4, y=py + 2)])], away),
        k.npc(f'{LOC}BlackBelt', fm, 'BlackBelt', [text('AgathaWhuppedUs')], late),
        k.npc(f'{LOC}CooltrainerM', fm, 'CooltrainerM', [text('LancesCousinGymLeaderFarAway')], late),
        *frlg_script.journals(k, fm, LOC, 'PokemonJournal_Text_SpecialFeatureLance', late),
        frlg_script.on_load(f'{LOC}NewLeagueRun', frlg_league_again.new_run(), background=True),
        *(o for o in V.nurse(fm, inside, LOC) if o[1] != 'pokecenterComputer'),     # the PC there was placed by hand
        (f'{LOC}Clerk', 'npc', at['x'], at['y'], 1, 1, {
            'overworld-texture': 'clerk', 'facing-direction': 'right', 'script-repeatable': True,
            'script': [V._c('open_shop', items=','.join(stock(root)))]}),
    ]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_puzzles as P
    fm = F.Decomp(str(B.DEFAULT_DECOMP)).load_map(MAP)
    m = P.MasterText(B.INSIDE_MASTER)
    ox, oy = P.offset(m, LOC, fm)
    inside = json.loads(B.INSIDE_MASTER.read_text())
    k = frlg_script.Ctx(frlg_events.Scripts(B.DEFAULT_DECOMP), inside, B.DEFAULT_DECOMP)
    for name, otype, x, y, w, h, props in objects(MAP, fm, inside, B.DEFAULT_DECOMP, k):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
