#!/usr/bin/env python3
"""
FRLG's double battles: the twins, couples and siblings who battle as a pair (`trainerbattle_double`).

pokefirered has one trainer for the two of them ("RAY & TYRA", one Pokémon each) and two people who start the same
battle. On our maps each is a `trainer` with their own name and Pokémon, tied together by `double-partner`
(docs/map_building.md): the game joins them for the battle, and they are beaten together.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put the properties on the pairs in the masters
as they are, without rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_doubles.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent

# trainerPic → the battle art in worlds/_base/characters/trainer/
PIC_TEXTURE = {
    'TRAINER_PIC_TWINS': 'twins', 'TRAINER_PIC_YOUNG_COUPLE': 'young_couple', 'TRAINER_PIC_CRUSH_KIN': 'crush_kin',
    'TRAINER_PIC_SIS_AND_BRO': 'sis_and_bro', 'TRAINER_PIC_COOL_COUPLE': 'cool_couple',
}


def halves(info):
    """The two people of a pair, as the trainer names them: 'RAY & TYRA' → ['Ray', 'Tyra']."""
    return [n.strip().capitalize() for n in info['name'].split('&')]


def half(info, script):
    """Which of the pair a script belongs to (…_EventScript_Tyra → 1), or None."""
    name = script.rsplit('_', 1)[-1].capitalize()
    return halves(info).index(name) if name in halves(info) else None


def props(info, i, base, not_enough):
    """The properties that make half `i` of a pair battle with the other; `base` is the map's object-name prefix."""
    p = {'battle-texture': PIC_TEXTURE[info['pic']], 'double-partner': base + halves(info)[1 - i]}
    if i == 0:
        p['double-lead'] = True
    if not_enough:
        p['text-not-enough-pokemon'] = not_enough
    return p


def pairs(scripts, trainers):
    """{(const, half): not-enough-Pokémon text} for every double battle in the scripts."""
    out = {}
    for label, body in scripts.body.items():
        for st in body:
            op, _, rest = st.strip().partition(' ')
            if op == 'trainerbattle_double':
                a = [x.strip() for x in rest.split(',')]
                i = half(trainers.info[a[0]], label)
                if i is not None:
                    out[a[0], i] = scripts.text.get(a[3])
    return out


def _set(block, name, value):
    """`block` (an object's text) with a property set, in the way Tiled writes it."""
    v = str(value).lower() if isinstance(value, bool) else json.dumps(value)
    t = 'bool' if isinstance(value, bool) else 'string'
    pad = ' ' * 24
    new = f'{pad}{{\n{pad} "name":"{name}",\n{pad} "type":"{t}",\n{pad} "value":{v}\n{pad}}}'
    old = re.compile(r'^ {24}\{\n {25}"name":"' + re.escape(name) + r'",\n(?: {25}.*\n)+? {24}\}', re.M)
    if old.search(block):
        return old.sub(lambda _: new, block, count=1)
    # Alphabetical, as Tiled saves them.
    for m in re.finditer(r'^ {24}\{\n {25}"name":"([^"]+)"', block, re.M):
        if m.group(1) > name:
            return block[:m.start()] + new + ', \n' + block[m.start():]
    raise ValueError(f'nowhere to put {name}')


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_events as E
    scripts, trainers = E.Scripts(B.DEFAULT_DECOMP), E.Trainers(B.DEFAULT_DECOMP)
    want = {}
    for (const, i), text in pairs(scripts, trainers).items():
        info = trainers.info[const]
        if info['pic'] in PIC_TEXTURE:
            want[tuple(halves(info)), i] = (info, text)
    for path in sorted({B.DUNGEON_MASTER, B.INSIDE_MASTER, HERE / 'kanto.json'}):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        text = raw.replace('\r\n', '\n')
        names = [o['name'] for l in json.loads(text)['layers'] if l['type'] == 'objectgroup' for o in l['objects']
                 if o['type'] == 'trainer']
        for (two, i), (info, not_enough) in want.items():
            for name in names:
                if not name.endswith(two[i]):
                    continue
                base = name[:-len(two[i])]
                if base + two[1 - i] not in names:
                    continue
                at = text.index(f'\n                 "name":"{name}",\n')
                a, b = text.rindex('\n                {\n', 0, at), text.index('\n                }', at)
                block = text[a:b]
                for k, v in props(info, i, base, not_enough).items():
                    block = _set(block, k, v)
                text = text[:a] + block + text[b:]
                print(f'{name}: with {base + two[1 - i]}')
        text = B.tiled_json.dumps(json.loads(text), *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(path.name, 'written' if text != raw else 'unchanged')


if __name__ == '__main__':
    main()
