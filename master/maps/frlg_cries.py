#!/usr/bin/env python3
"""
FRLG's `playmoncry`s in map scripts that ours don't have by themselves. A `pkmn` object cries when it's talked to;
the two sleeping Snorlax and the dolls in Copycat's room don't (`cry: false`), Snorlax cries as it wakes up
(EventScript_SnorlaxAwake), after the POKé FLUTE's song (EventScript_AwakenSnorlax's fanfare), and the Power Plant's item-ball Electrode before they attack. Marowak's ghost is in
frlg_ghosts.py.

It works on the masters as they are, and a rerun changes nothing. After build_kanto_frlg.py, and by itself, run

    python3 worlds/kanto/master/maps/frlg_cries.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))  # by the checkout's path: Python's own entry follows the worlds/ symlink

import build_kanto_frlg as B  # noqa: E402
from frlg_music import has_battle, is_cmd, put  # noqa: E402

SILENT = {'SaffronCityCopycatsHouseF2Pikachu', 'SaffronCityCopycatsHouseF2Jigglypuff', 'Route12Snorlax', 'Route16Snorlax'}
BEFORE_BATTLE = {
    'Route12SnorlaxFluteW': 'snorlax', 'Route12SnorlaxFluteE': 'snorlax',
    'Route16SnorlaxFluteW': 'snorlax', 'Route16SnorlaxFluteE': 'snorlax',
    'PowerPlantElectrode': 'electrode', 'PowerPlantElectrode2': 'electrode',
}

FLUTE = {'cmd': 'play_sound', 'key': 'poke_flute', 'wait': True}


def main():
    done = set()
    for path in (HERE / 'kanto.json', B.INSIDE_MASTER, B.DUNGEON_MASTER):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        m = json.loads(raw)
        for o in (o for l in m['layers'] for o in l.get('objects', [])):
            if o['name'] in SILENT and o['type'] == 'pkmn':
                put(o, 'cry', 'bool', False)
            elif o['name'] in BEFORE_BATTLE:
                script = next(p for p in o['properties'] if p['name'] == 'script')['value']
                cmds = script if isinstance(script, list) else script['script']
                cmds[:] = [c for c in cmds if not is_cmd(c, 'cry')]
                at = next(i for i, c in enumerate(cmds) if has_battle(c))
                value = {'cmd': 'cry', 'mode': 'encounter', 'species': BEFORE_BATTLE[o['name']]}
                cmds.insert(at, {'propertytype': 'cmd-cry', 'type': 'class', 'value': value})
                if 'SnorlaxFlute' in o['name']:   # after "played the POKé FLUTE."
                    cmds[:] = [c for c in cmds if not is_cmd(c, 'play_sound')]
                    cmds.insert(1, {'propertytype': 'cmd-play_sound', 'type': 'class', 'value': FLUTE})
            else:
                continue
            done.add(o['name'])
        text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(path.name, 'written' if text != raw else 'unchanged')
    missing = (SILENT | BEFORE_BATTLE.keys()) - done
    assert not missing, missing


if __name__ == '__main__':
    main()
