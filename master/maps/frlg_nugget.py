#!/usr/bin/env python3
"""
Nugget Bridge's prize (data/maps/Route24/scripts.inc): the rocket grunt past the five trainers stops the player,
hands over a NUGGET, asks them to join TEAM ROCKET and battles. Talking to the grunt does the same.

The scene is the grunt's `pre-battle-script`, so both ways in play it; the two tiles beside the grunt are triggers that
send them at the player (`fight_trainer`) until they are beaten.

build_kanto_frlg.py uses this when it builds the outdoor map. Run it by itself to put it in the master as it is,
without rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_nugget.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAP = 'Route24'
GRUNT = 'Route24Grunt'
SCRIPT = f'{MAP}_EventScript_Rocket'


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def trainer(script, texts):
    """What the trainer with FRLG's `script` has besides their battle."""
    if script != SCRIPT:
        return {}

    def say(name):
        return _c('text', text=texts[f'{MAP}_Text_{name}'])

    return {
        'pre-battle-script': [
            say('JustEarnedFabulousPrize'),
            _c('give_item', item='nugget'),
            say('ReceivedNuggetFromMysteryTrainer'),
            _c('bgm_start', key='encounter_rocket'),
            say('JoinTeamRocket'),
        ],
        'post-defeat-script': [say('YoudBecomeTopRocketLeader')],
    }


def objects(n, fm):
    """[(name, type, x, y, w, h, props)] of the tiles that set the grunt off, in outdoor map `n`'s own tiles."""
    if n != MAP:
        return []
    unbeaten = {'comparison': 'eq', 'key': f'trainer_defeated_{GRUNT}', 'type': 'flag',
                'value': [{'type': 'string', 'value': 'false'}]}
    tiles = [e for e in fm.json['coord_events'] if e.get('script', '').startswith(f'{MAP}_EventScript_RocketTrigger')]
    return [(f'{n}NuggetTrigger{i}', 'trigger', e['x'], e['y'], 1, 1,
             {'trigger': 'enter', 'only_if': unbeaten, 'script': [_c('fight_trainer', trainer=GRUNT)],
              'script-repeatable': True}) for i, e in enumerate(tiles, 1)]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    m = P.MasterText(B.OUTDOOR_MASTER)
    ox, oy = B.Outdoor(d, m.data).offset(MAP)
    for name, otype, x, y, w, h, props in objects(MAP, d.load_map(MAP)):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    m.add_props(GRUNT, trainer(SCRIPT, E.Scripts(B.DEFAULT_DECOMP).text))
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
