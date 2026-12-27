#!/usr/bin/env python3
"""
FRLG's VS Seeker: which trainers take rematches, the stronger teams they come back with (`sRematches`, src/vs_seeker.c)
and what they say then, plus the woman in Vermilion's Pokémon Center who gives the device away.

A row of `sRematches` is a trainer and up to five more teams. A later one is only used once the game has got that far
(TryGetRematchTrainerIdGivenGameState), which is each team's `only_if`; SKIP means "nothing new here". Trainers
listed with only themselves battle with the same team every time.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put the properties on the trainers in the
masters as they are, without rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_rematches.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

import frlg_doubles as D

HERE = pathlib.Path(__file__).parent

# Place in the row → the flag that opens it (1 needs only the VS Seeker itself).
TIER_FLAG = {2: 'visited_celadon', 3: 'visited_fuchsia', 4: 'defeated_rival_champion', 5: 'defeated_rival_champion'}

WOMAN = 'VermilionCity_PokemonCenter_1F'
WOMAN_SCRIPT = f'{WOMAN}_EventScript_VSSeekerWoman'


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def scripts(texts):
    """{FRLG script: our `script`} for the woman, from the decomp's `texts` (frlg_events.Scripts.text)."""
    say = lambda name: _c('text', text=texts[f'{WOMAN}_Text_{name}'])
    return {WOMAN_SCRIPT: [_c('if_flag', key='got_vs_seeker', value='true', then=[say('ExplainVSSeeker')], **{'else': [
        say('UrgeToBattleSomeoneAgain'), _c('give_item', item='vs_seeker'),
        _c('set_flag', key='got_vs_seeker', value=True), say('UseDeviceForRematches')]})]}


def rows(root):
    """{TRAINER_X: [(place, TRAINER_X_2), …]}, only the teams that are new."""
    src = (pathlib.Path(root) / 'src/vs_seeker.c').read_text()
    src = src.split('sRematches[] = {', 1)[1]
    src = src[:src.index('\n};')]
    out = {}
    for row in re.findall(r'\{\s*\{([^}]*)\}', src):
        ids = [x.strip() for x in row.split(',') if x.strip()]
        out[ids[0]] = [(i, t) for i, t in enumerate(ids) if i and t not in ('SKIP', ids[0])]
    return out


def intros(scripts_):
    """{(TRAINER_X, script name without 'Rematch'): what they say before a rematch}."""
    out = {}
    for label, body in scripts_.body.items():
        for st in body:
            op, _, rest = st.strip().partition(' ')
            if op.startswith('trainerbattle_rematch'):
                a = [x.strip() for x in rest.split(',')]
                out[a[0], label.removesuffix('Rematch')] = scripts_.text.get(a[1])
    return out


def props(const, rematches, intro, trainers, half=None):
    """[(name, type, value)] for a trainer of `rematches`; `half`: which of a pair (frlg_doubles)."""
    p = [('vs-seeker', 'bool', True)]
    if intro:
        p.append(('text-rematch-intro', 'string', intro))
    teams = []
    for place, other in rematches[const]:
        team = trainers.team(other)
        v = {'pokemon': team if half is None else team[half:half + 1]}
        if place in TIER_FLAG:
            v['only_if'] = {'key': TIER_FLAG[place], 'value': [{'type': 'string', 'value': 'true'}]}
        teams.append({'propertytype': 'rematch-team', 'type': 'class', 'value': v})
    if teams:
        p.append(('rematch-teams', 'list', teams))
    return p


def put(o, new):
    """Set the properties of `props` on a map object, in alphabetical order."""
    for name, t, value in new:
        ps = o['properties']
        prop = {'name': name, 'type': t, 'value': value}
        i = next((i for i, q in enumerate(ps) if q['name'] >= name), len(ps))
        if i < len(ps) and ps[i]['name'] == name:
            ps[i] = prop
        else:
            ps.insert(i, prop)


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    root = B.DEFAULT_DECOMP
    s, trainers = E.Scripts(root), E.Trainers(root)
    rematches = rows(root)

    # Our object names end in the trainer's; the map it is on is in the script's label.
    want = {}
    for (const, label), intro in intros(s).items():
        if const not in rematches:
            continue
        info, place = trainers.info[const], label.split('_EventScript_')[0].replace('_', '')
        i = D.half(info, label) if info['pic'] in D.PIC_TEXTURE else None
        name = D.halves(info)[i] if i is not None else E.display_name(info['name'])
        want[place, B.camel(name.replace(' ', '_'))] = (const, props(const, rematches, intro, trainers, i))

    found = set()
    for path in sorted({B.DUNGEON_MASTER, B.INSIDE_MASTER, HERE / 'kanto.json'}):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        m = json.loads(raw)
        for l in m['layers']:
            for o in l.get('objects', []):
                if o['type'] != 'trainer':
                    continue
                for key, (const, new) in want.items():
                    if o['name'] == key[0] + key[1]:
                        put(o, new)
                        found.add(key)
        text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(path.name, 'written' if text != raw else 'unchanged')
    print(f'{len(found)} trainers take rematches; not on our maps: '
          + ', '.join(sorted(''.join(k) for k in want if k not in found)))

    d = F.Decomp(str(root))
    m = P.MasterText(B.INSIDE_MASTER)
    _, lname, (dx, dy), variant = B.VARIANT_EVENTS[WOMAN]
    ox, oy = (a + b for a, b in zip(m.location(lname), (dx, dy)))
    for e in d.load_map(WOMAN).json['object_events']:
        if e['script'] == WOMAN_SCRIPT:
            gfx = e['graphics_id'][len('OBJ_EVENT_GFX_'):]
            m.put(lname + variant.capitalize() + B.camel(gfx), 'npc', ox + e['x'], oy + e['y'], 1, 1,
                  {'overworld-texture': E.GFX_TEXTURE[gfx], 'script': scripts(s.text)[WOMAN_SCRIPT],
                   'script-repeatable': True, 'only_if': B.only_if_variant(variant)['value'],
                   **E.movement(e['movement_type'].removeprefix('MOVEMENT_TYPE_'),
                                (e['movement_range_x'], e['movement_range_y']))})
    print(m.path.name, 'woman written' if m.save() else 'woman unchanged')


if __name__ == '__main__':
    main()
