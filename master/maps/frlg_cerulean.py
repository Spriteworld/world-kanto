#!/usr/bin/env python3
"""
What keeps the player in Cerulean until BILL has given them the S.S. TICKET (data/maps/CeruleanCity/scripts.inc,
CeruleanCity_OnTransition): a policeman in front of the robbed house, the way through to Route 5, and a SLOWBRO with
its trainer in front of the tree that can be CUT. With the ticket they stand aside.

FRLG moves one set of people with setobjectxy; here each stands twice, under opposite conditions. They stand aside
too for a save that is already past them (`PASSED`), who couldn't come back to BILL otherwise, and with the doors
shuffled, when the robbed house's door leads anywhere.

build_kanto_frlg.py uses this. Run it by itself to put them in the master as it is, without rebuilding it:

    python3 worlds/kanto/master/maps/frlg_cerulean.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

from frlg_gamecorner import _c  # noqa: E402

MAP = 'CeruleanCity'
TICKET = 'got_ss_ticket'
# Any of these: nobody is in the way.
PASSED = [TICKET, 'got_tm28_from_rocket', 'visited_vermilion', 'visited_lavender', 'visited_saffron', 'doors_shuffled']
# The people objects() makes.
PLACED = {f'{MAP}_EventScript_{s}' for s in ('Policeman', 'Slowbro', 'Lass', 'LittleBoy')}

ORDERS = {'sonicboom': ('SlowbroUseSonicboom', 'SlowbroPayAttention'),
          'punch': ('SlowbroPunch', 'NoYouBlewItAgain'),
          'withdraw': ('SlowbroWithdraw', 'HardToControlMonsObedience')}
SLOWBRO = {'snooze': 'SlowbroTookSnooze', 'loafing': 'SlowbroLoafingAround',
           'turned': 'SlowbroTurnedAway', 'ignored': 'SlowbroIgnoredOrders'}


def _when(blocking):
    return {'comparison': 'nin' if blocking else 'in', 'type': 'flag',
            'value': [{'type': 'string', 'value': f} for f in PASSED]}


def objects(texts):
    """[(name, type, x, y, w, h, props)] in FRLG's tiles."""
    def say(name):
        return _c('text', text=texts[f'{MAP}_Text_{name}'])

    def one_of(key, lines):
        return [_c('random_var', key=key, values=list(lines)),
                *(_c('if_var', key=key, value=k, then=[say(t) for t in said], **{'else': []})
                  for k, said in lines.items())]

    police = {'overworld-texture': 'police_man', 'facing-direction': 'down', 'text': texts[f'{MAP}_Text_PeopleHereWereRobbed']}
    lass = {'overworld-texture': 'lass', 'script-repeatable': True, 'script': one_of('slowbro_order', ORDERS)}
    slowbro = {'texture': '80', 'facing-direction': 'down', 'script-repeatable': True,
               'script': one_of('slowbro_mood', {k: (t,) for k, t in SLOWBRO.items()})}
    return [
        ('CeruleanCityPolicemanBlocking', 'npc', 30, 12, 1, 1, {**police, 'only_if': _when(True)}),
        ('CeruleanCityPoliceman', 'npc', 31, 12, 1, 1, {**police, 'only_if': _when(False)}),
        ('CeruleanCitySlowbroBlocking', 'pkmn', 26, 31, 1, 1, {**slowbro, 'only_if': _when(True)}),
        ('CeruleanCitySlowbro', 'pkmn', 32, 29, 1, 1, {**slowbro, 'only_if': _when(False)}),
        ('CeruleanCityLassBlocking', 'npc', 27, 31, 1, 1, {**lass, 'facing-direction': 'left', 'only_if': _when(True)}),
        ('CeruleanCityLass', 'npc', 33, 29, 1, 1, {**lass, 'facing-direction': 'left', 'only_if': _when(False)}),
        ('CeruleanCityLittleBoy', 'npc', 16, 21, 1, 1, {
            'overworld-texture': 'little_boy', 'move': True, 'move-radius-x': 0, 'move-radius-y': 3, 'move-rate': 1800, 'script-repeatable': True,
            'script': [_c('if_flag', key=TICKET, value='true', then=[say('YouCanCutDownSmallTrees')],
                          **{'else': [say('IfSlowbroWasntThereCouldCutTree')]})]}),
    ]


def main():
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
