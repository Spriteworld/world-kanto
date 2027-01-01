#!/usr/bin/env python3
"""
The guards who ask for badges on the way to the POKéMON LEAGUE (data/scripts/route23.inc): one in Route 22's gate, seven
on Route 23. Walking past one without the badge, the player is told so and sent a step back. The first time they come by
with it the guard says so too, with the level-up jingle, and lets them on; `shown_<badge>` remembers it
(VAR_MAP_SCENE_ROUTE23 in the game), and from then on only talking to the guard says it again.

The guards and the triggers beside them were placed by hand: this only rewrites what they do. Hand edits elsewhere stay;
a rerun changes nothing:

    python3 worlds/kanto/master/maps/frlg_guards.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
NAME = re.compile(r'((?:Route23|Route22NorthEntrance)([A-Z][a-z]+)BadgeGuard)(Trigger\d+)?$')


def scripts(guard, badge):
    """(what the guard says when talked to, what happens on the tiles beside them)"""
    from frlg_script import c, flag, iff, look, sound
    name = f'{badge.upper()}BADGE'

    def say(text):
        return c('text', text=text)

    if badge == 'Boulder':
        stop = [say(f"Only truly skilled TRAINERS are\nallowed through.\n\nYou don't have the {name}\nyet!"),
                sound('boo'), say("Rules are rules.\nI can't let you pass.")]
        on = [sound('level_up'), say(f'Oh! That is the {name}!\nGo right ahead.')]
    else:
        only = say(f'You can pass here only if you have\nthe {name}.')
        stop = [only, sound('boo'), say(f"You don't have the {name}\nyet.\n\nYou have to have it to get to\nthe POK{{e}}MON LEAGUE.")]
        on = [only, sound('level_up'), say(f'Oh! That is the {name}!\n\nOkay, then.\nPlease, go right ahead.')]
    has, shown = f'has_{badge.lower()}badge', f'shown_{badge.lower()}badge'
    back = [c('knockback', target='player', direction='down', tiles=1)]
    return ([iff(has, [*on, flag(shown)], stop)],
            [look(guard, 'left'), iff(has, [*on, flag(shown)], [*stop, *back]), look(guard, 'down')])


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_puzzles as P
    for path in (B.OUTDOOR_MASTER, B.INSIDE_MASTER):
        m = P.MasterText(path)
        for layer in m.data['layers']:
            for o in layer.get('objects', []):
                found = NAME.match(o['name'])
                if not found:
                    continue
                guard, badge, trigger = found.groups()
                talk, step = scripts(guard, badge)
                props = {p['name']: p['value'] for p in o['properties']}
                props['script'] = step if trigger else talk
                if trigger:
                    props['only_if'] = {'comparison': 'eq', 'key': f'shown_{badge.lower()}badge', 'type': 'flag',
                                        'value': [{'type': 'string', 'value': 'false'}]}
                m.put(o['name'], o['type'], o['x'] // 32, o['y'] // 32, o['width'] // 32, o['height'] // 32, props, gen=False)
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
