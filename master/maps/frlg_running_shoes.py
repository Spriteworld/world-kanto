#!/usr/bin/env python3
"""
The RUNNING SHOES (data/maps/PewterCity/scripts.inc): once BROCK is beaten, PROF. OAK's aide waits at Pewter's east side with
a pair from Mom. Walking past stops the player; talking to the aide does the same.

The aide who takes players without the BOULDERBADGE to the GYM (`PewterAide`, placed by hand) stands on the same tile. This
one is put there as the map loads, and only while the shoes are still to be had, so the way out is never open beside them.

build_kanto_frlg.py uses this when it builds the outdoor map. Run it by itself to put it in the master as it is,
without rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_running_shoes.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAP = 'PewterCity'
AIDE = 'PewterShoesAide'
SPOT = 'AideBlocker'            # the anchor on the tile both aides stand on
AIDE_AT = (44, 20)              # that tile, in Pewter's own tiles
WAITING = 'pewter_shoes_aide'   # map variable: the aide is there with the shoes


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _when(kind, key, value):
    return {'comparison': 'eq', 'key': key, 'type': kind, 'value': [{'type': 'string', 'value': value}]}


def objects(texts):
    """[(name, type, x, y, w, h, props)] in Pewter's own tiles."""
    def say(name):
        return _c('text', text=texts[f'{MAP}_Text_{name}'])

    give = [
        _c('face_char', character1=AIDE, character2='player'),
        _c('face_char', character1='player', character2=AIDE),
        say('AskedToDeliverThis'),
        _c('set_flag', key='has_running_shoes', value=True),
        say('ReceivedRunningShoesFromAide'),
        say('SwitchedShoesWithRunningShoes'),
        say('ExplainRunningShoes'),
        say('MustBeGoingBackToLab'),
        _c('set_var', key=WAITING, value='false'),
        _c('move_npc', character=AIDE, path=['left'] * 9),
        _c('remove_npc', name=AIDE),
        say('RunningShoesLetterFromMom'),
    ]
    x, y = AIDE_AT
    return [
        (f'{AIDE}Comes', 'trigger', x, y, 1, 1, {
            'trigger': 'map_enter', 'background': True, 'only_if': _when('flag', 'has_boulderbadge', 'true'), 'script-repeatable': True,
            'script': [_c('if_flag', key='has_running_shoes', comparison='eq', value='false', then=[
                _c('spawn_npc', name=AIDE, texture='scientist', anchor=SPOT, facing='down', script=give),
                _c('set_var', key=WAITING, value='true'),
            ])]}),
        (f'{AIDE}Stops', 'trigger', x, y + 1, 1, 3, {
            'trigger': 'enter', 'only_if': _when('variable', WAITING, 'true'), 'script-repeatable': True,
            'script': [
                _c('disable_input'),
                _c('show_exclamation', target=AIDE),
                say('OhPlayer'),
                _c('walk_to_char', character1=AIDE, character2='player', side='up'),
                *give,
                _c('enable_input'),
            ]}),
    ]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    m = P.MasterText(B.OUTDOOR_MASTER)
    ox, oy = B.Outdoor(F.Decomp(str(B.DEFAULT_DECOMP)), m.data).offset(MAP)
    for name, otype, x, y, w, h, props in objects(E.Scripts(B.DEFAULT_DECOMP).text):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
