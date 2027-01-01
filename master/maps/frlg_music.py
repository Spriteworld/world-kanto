#!/usr/bin/env python3
"""
FRLG's music: each map's own track (`music` in its map.json), the theme a trainer comes up to the player with
(PlayTrainerEncounterMusic, src/battle_setup.c) and the rival's themes around his battles. The tracks are rendered by
scripts/gba-music.mjs (docs/Audio.md).

It works on the masters as they are: `bgm` and `keep_bgm` in the locations' `map-settings`, `encounter-music` on the
trainers and `bgm_start` in the rival's scripts. A rerun changes nothing, and hand edits stay unless they are on those.
After build_kanto_frlg.py, and by itself, run

    python3 worlds/kanto/master/maps/frlg_music.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))  # by the checkout's path: Python's own entry follows the worlds/ symlink

import build_kanto_frlg as B  # noqa: E402
import frlg_decomp as F  # noqa: E402
import frlg_doubles as D  # noqa: E402
import frlg_events as E  # noqa: E402

# Song → key in worlds/kanto/sounds.json, where it isn't the song's own name.
KEYS = {'evolution': 'safari_zone', 'vermillion': 'vermilion', 'oak_lab': 'prof_oak_lab', 'hall_of_fame': 'slow_pallet',
        # The Sevii Islands' own songs aren't in bgm/ yet: the nearest we have.
        'sevii_123': 'pallet', 'sevii_cave': 'mt_moon', 'net_center': 'poke_center',
        'sevii_45': 'pallet', 'sevii_67': 'pewter', 'sevii_route': 'route3', 'sevii_dungeon': 'mt_moon', 'trainer_tower': 'gym'}
# Our locations that stand for several of theirs, or for one of another name.
SAME = {'PokeMart': 'ViridianCity_Mart', 'PokemonCenter': 'ViridianCity_PokemonCenter_1F', 'Route21': 'Route21_North'}
# Overworld_MusicCanOverrideMapMusic: neither the bike's nor the surf music plays here.
KEEP = {'MAPSEC_KANTO_VICTORY_ROAD', 'MAPSEC_ROUTE_23', 'MAPSEC_INDIGO_PLATEAU'}

GIRL = {'FEMALE', 'GIRL', 'TWINS'}
ROCKET = {'SUSPICIOUS', 'AQUA', 'MAGMA'}
# Trainers placed by hand under a name of our own: by what they look like.
GIRL_TEXTURES = {'lass', 'picnicker', 'woman_1', 'woman_2', 'beauty', 'channeler', 'cooltrainer_f', 'crush_girl', 'swimmer2_f'}
LEADERS = {'brock', 'misty', 'surge', 'erika', 'koga', 'sabrina', 'blaine'}

RIVAL_BATTLES = {'Route22RivalEarly', 'Route22RivalLate', 'CeruleanRival', 'PalletFirstRivalBattle', 'SSAnneRival',
                 'PokemonTowerRivalRight', 'PokemonTowerRivalBelow', 'SilphCoRival7F', 'ChampionsRoomRivalBattle'}


def map_music(d):
    """{location: (key, keeps it while riding)}"""
    out = {}
    names = {*B.select_maps(d)[0], *d.map_groups()['gMapGroup_TownsAndRoutes'], *B.HAND_EVENTS}
    where = {n: [B.HAND_EVENTS[n][1] if n in B.HAND_EVENTS else B.loc_name(n), n] for n in names}
    for n, locations in [*sorted(where.items()), *((n, [l]) for l, n in SAME.items())]:
        j = d.map_json(n)
        song = j['music'].removeprefix('MUS_').lower()
        if song == 'none':      # Birth Island: only the wind
            continue
        for l in locations:
            out[l] = (KEYS.get(song, song), j['region_map_section'] in KEEP)
    return out


def trainer_music(root, s, trainers):
    """{our trainer's object name: 'girl' | 'boy' | 'rocket' | 'gym_leader'}"""
    kind = dict(re.findall(r'\[(TRAINER_\w+)\] = \{.*?TRAINER_ENCOUNTER_MUSIC_(\w+)',
                           (pathlib.Path(root) / 'src/data/trainers.h').read_text(), re.S))
    out = {}
    for label, body in s.body.items():
        for st in body:
            op, _, rest = st.strip().partition(' ')
            const = rest.split(',')[0].strip()
            if not op.startswith('trainerbattle') or const not in trainers.info:
                continue
            info, frlg = trainers.info[const], label.split('_EventScript_')[0]
            music = ('rocket' if const == 'TRAINER_LEADER_GIOVANNI' else
                     'gym_leader' if const.startswith(('TRAINER_LEADER_', 'TRAINER_ELITE_FOUR_')) else
                     'girl' if kind[const] in GIRL else 'rocket' if kind[const] in ROCKET else 'boy')
            names = {info['name'], *(D.halves(info) if info['pic'] in D.PIC_TEXTURE else ())}
            for name in names:
                for place in (frlg.replace('_', ''), B.loc_name(frlg), 'VF' if frlg == 'ViridianForest' else None):
                    if place:
                        out[place + B.camel(E.display_name(name).replace(' ', '_'))] = music
    return out


def by_look(o):
    texture = next((p['value'] for p in o['properties'] if p['name'] == 'overworld-texture'), '')
    return ('rocket' if 'Grunt' in o['name'] or texture == 'giovanni' else
            'gym_leader' if texture in LEADERS else 'girl' if texture in GIRL_TEXTURES else 'boy')


def put(o, name, t, value, **extra):
    """Set one property, in alphabetical order; a class member set is kept in order too."""
    ps = o.setdefault('properties', [])
    prop = {'name': name, **extra, 'type': t, 'value': value}
    i = next((i for i, q in enumerate(ps) if q['name'] >= name), len(ps))
    if i < len(ps) and ps[i]['name'] == name:
        ps[i] = prop
    else:
        ps.insert(i, prop)


def is_cmd(c, name):
    return c['propertytype'] == f'cmd-{name}'


def has_battle(c):
    return is_cmd(c, 'start_battle') or any(has_battle(x) for k in ('then', 'else') for x in c['value'].get(k) or [])


def score(cmds, exit_theme):
    """The rival's themes in a script: his own up to the battle, the one he leaves with after it, then the map's."""
    cmds[:] = [c for c in cmds if not is_cmd(c, 'bgm_start')]
    # Down to the list the battles (one for each starter) are in.
    inner = [c for c in cmds if has_battle(c)]
    if len(inner) == 1 and not is_cmd(inner[0], 'start_battle'):
        return score(inner[0]['value']['then'], exit_theme)
    play = lambda key: {'propertytype': 'cmd-bgm_start', 'type': 'class', 'value': {'cmd': 'bgm_start', 'key': key}}
    last = max(i for i, c in enumerate(cmds) if has_battle(c))
    if exit_theme:
        cmds.insert(last + 1, play('rival_exit'))
        cmds.append(play('map'))
    cmds.insert(0, play('encounter_rival'))


def main():
    root = B.DEFAULT_DECOMP
    maps = map_music(F.Decomp(str(root)))
    themes = trainer_music(root, E.Scripts(root), E.Trainers(root))
    sounds = json.loads((HERE.parent.parent / 'sounds.json').read_text())['bgm']
    silent, looks, rivals = [], [], set()
    for path in (HERE / 'kanto.json', B.INSIDE_MASTER, B.DUNGEON_MASTER):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        m = json.loads(raw)
        for l in m['layers']:
            for o in l.get('objects', []):
                if l['name'] == 'maps':
                    if o['name'] not in maps:
                        silent.append(o['name'])
                        continue
                    key, keep = maps[o['name']]
                    assert key in sounds, f'{o["name"]}: no track {key}'
                    old = next((p['value'] for p in o.get('properties', []) if p['name'] == 'map-settings'), {})
                    value = {**old, 'bgm': key, **({'keep_bgm': True} if keep else {})}
                    put(o, 'map-settings', 'class', dict(sorted(value.items())), propertytype='map-settings')
                elif o['type'] == 'trainer':
                    if o['name'] not in themes:
                        looks.append(o['name'])
                    put(o, 'encounter-music', 'string', themes.get(o['name']) or by_look(o))
                elif o['name'] in RIVAL_BATTLES:
                    script = next(p for p in o['properties'] if p['name'] == 'script')['value']
                    score(script if isinstance(script, list) else script['script'],
                          o['name'] != 'ChampionsRoomRivalBattle')
                    rivals.add(o['name'])
        text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(path.name, 'written' if text != raw else 'unchanged')
    print('locations without music:', ', '.join(silent) or 'none')
    print(f'{len(looks)} trainers by their looks:', ', '.join(looks))
    assert rivals == RIVAL_BATTLES, RIVAL_BATTLES - rivals


if __name__ == '__main__':
    main()
