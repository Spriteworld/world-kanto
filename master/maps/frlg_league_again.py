#!/usr/bin/env python3
"""
The Pokémon League can be won again. Going to the League's Pokémon Center starts a new run (frlg_league.py `new_run`): the
ELITE FOUR battle once more and `league_champion_beaten`, which hides the Champion, is cleared; `defeated_rival_champion`
stays set for good. Here: the ELITE FOUR's `rematch-teams` and what they say then, and the Champion's battle of a rerun. Their
stronger teams wait for the SEVII ISLANDS' machine (`sevii_linked`), as FRLG's do.

The objects are hand-made, so this only changes them where they are (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_league_again.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

import frlg_events as E
from frlg_doors import entered_flag
from frlg_rematches import put
from frlg_script import c, flag, iff

HERE = pathlib.Path(__file__).parent
FOUR = {'Lorelei': 'LoreleisRoom', 'Bruno': 'BrunosRoom', 'Agatha': 'AgathasRoom', 'Lance': 'LancesRoom'}
WON = 'league_champion_beaten'


def trainer(who):
    return f'PokemonLeague{FOUR[who]}{who}'


def new_run():
    """The script that starts a run of the League over."""
    return [flag(WON, False), *[flag(entered_flag(w), False) for w in FOUR], *[iff(f'trainer_defeated_{trainer(w)}', [c('rearm_trainer', trainer=trainer(w))]) for w in FOUR]]


def _value(st):
    return st['propertytype'].removeprefix('cmd-'), st['value']


def champion(script, intro, trainers):
    """The Champion's script, for the first run and the later ones; a script changed before is left as it is."""
    if any(_value(st)[0] == 'set_flag' and _value(st)[1]['key'] == WON for st in script):
        # The Hall of Fame counts the win itself (frlg_sevii_legends.py).
        return [st for st in script if _value(st)[0] != 'record_hall_of_fame']
    out, spoke = [], False
    for st in script:
        cmd, v = _value(st)
        if cmd == 'text' and not spoke:
            spoke = True
            st = iff('defeated_rival_champion', [c('text', text=intro)], [st])
        elif cmd == 'if_flag' and v['key'].startswith('rival_has_') and _value(v['then'][0])[0] == 'start_battle':
            first = v['then'][0]
            again = json.loads(json.dumps(first))
            again['value']['team'] = trainers.team('TRAINER_CHAMPION_REMATCH_' + v['key'].removeprefix('rival_has_').upper())
            v['then'][0] = iff('sevii_linked', [again], [first])
        out.append(st)
        if cmd == 'set_flag' and v['key'] == 'defeated_rival_champion':
            out.append(flag(WON))
    return out


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    scripts, trainers = E.Scripts(B.DEFAULT_DECOMP), E.Trainers(B.DEFAULT_DECOMP)

    def said(room):
        return re.sub(r'\{PLAY_BGM\}|\{MUS_\w+\}', '', scripts.text[f'PokemonLeague_{room}_Text_RematchIntro'])
    path = B.INSIDE_MASTER
    with open(path, encoding='utf-8', newline='') as f:
        raw = f.read()
    m = json.loads(raw)
    objects = {o['name']: o for l in m['layers'] if l['name'] == 'interactions' for o in l['objects']}
    for who, room in FOUR.items():
        team = {'propertytype': 'rematch-team', 'type': 'class', 'value': {
            'pokemon': trainers.team(f'TRAINER_ELITE_FOUR_{who.upper()}_2'),
            'only_if': {'key': 'sevii_linked', 'value': [{'type': 'string', 'value': 'true'}]}}}
        put(objects[trainer(who)], [('rematch-teams', 'list', [team]), ('text-rematch-intro', 'string', said(room))])
    for name in ('ChampionsRoomRivalBattle', 'ChampionRival'):
        for p in objects[name]['properties']:
            if p['name'] == 'only_if':
                p['value']['key'] = WON
            elif p['name'] == 'script':
                p['value'] = champion(p['value'], said('ChampionsRoom'), trainers)
    text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
    if text != raw:
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(text)
    print(path.name, 'League written' if text != raw else 'League unchanged')


if __name__ == '__main__':
    main()
