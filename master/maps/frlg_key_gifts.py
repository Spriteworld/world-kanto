#!/usr/bin/env python3
"""
The FAME CHECKER and the TEACHY TV: the scenes that give them (the rival in CERULEAN, the old man in VIRIDIAN after his
lesson), and the people who only after the League have something to say of someone in the FAME CHECKER
(../../build-fame-checker.py finds who says what).

Most of the objects are hand-made, so this only changes them where they are, or adds the missing people (hand edits stay;
a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_key_gifts.py && python3 worlds/_mapbuild/update_maps.py kanto
    python3 worlds/kanto/build-fame-checker.py
"""
import json
import pathlib
import sys

import frlg_events as E
from frlg_rematches import put
from frlg_script import Texts, c, flag, gone, iff, on_load, when

HERE = pathlib.Path(__file__).parent
CHAMPION = 'defeated_rival_champion'
# Who says something else after a flag: object → (the flag, the decomp's text).
LATER = {
    'aide2': (CHAMPION, 'PalletTown_ProfessorOaksLab_Text_OakIsGoingToHaveRadioShow'),
    'ProfLabDexNavAide': (CHAMPION, 'PalletTown_ProfessorOaksLab_Text_DaisyWillGroomMons'),
    'VermilionCityPokemonFanClubWorkerF': (CHAMPION, 'VermilionCity_PokemonFanClub_Text_ChairmanReallyAdoresHisMons'),
    'CeladonMansionF1OldWoman': (CHAMPION, 'CeladonCity_Condominiums_1F_Text_DaisyComesToBuyTea'),
    'ViridianGymGymGuy': ('trainer_defeated_ViridianGymGiovanni', 'ViridianCity_Gym_Text_GymGuyPostVictory'),
}
# Who is only there after the League: name → (master, tile, sprite, facing, moves, the decomp's text).
GOSSIPS = {
    'FuchsiaCityLass': ('kanto', (252, 323), 'lass', 'down', False, 'FuchsiaCity_Text_MyFatherIsGymLeader'),
    'SaffronCityCrushGirl': ('kanto', (321, 154), 'crush_girl', 'down', True, 'SaffronCity_Text_HowCanClubNotRecognizeLance'),
    'CeladonCityDepartmentStoreF2Woman': ('inside', (11, 357), 'woman_1', 'down', True, 'CeladonCity_DepartmentStore_2F_Text_LanceComesToBuyCapes'),
    'PokemonCenterLavenderBaldingMan': ('inside', (57, 7), 'balding_man', 'left', False,
                                        'LavenderTown_PokemonCenter_1F_Text_HearMrFujiNotFromAroundHere'),
}
LAVENDER = {'type': 'variant', 'value': [{'type': 'string', 'value': 'lavender'}]}


def lists(v):
    """Every list of commands of a script, itself first."""
    if isinstance(v, list):
        yield v
        for x in v:
            yield from lists(x)
    elif isinstance(v, dict):
        for x in v.values():
            yield from lists(x)


def says(script, key):
    return key in json.dumps(script)


def later(o, key, text):
    """`o` says `text` once the flag is set; by a script's own first question when it has one that comes before."""
    props = {p['name']: p['value'] for p in o['properties']}
    script = props.get('script') or [c('text', text=props['text'])]
    if says(script, key):
        return
    first = script[0]['value']
    said = [c('text', text=text)]
    if first.get('key', '').startswith('got_'):      # first what they give
        first['then'] = [iff(key, said, first['then'])]
    else:
        script = [iff(key, said, script)]
    o['properties'] = [p for p in o['properties'] if p['name'] != 'text']
    put(o, [('script', 'list', script), ('script-repeatable', 'bool', True)])


def gift(objects, name, item, before, after, where):
    """What the scene of an object gives, after the command `where` finds in one of its lists."""
    script = next(p['value'] for p in objects[name]['properties'] if p['name'] == 'script')
    if says(script, f'got_{item}'):
        return
    place = [(run, i) for run in lists(script) for i, st in enumerate(run) if isinstance(st, dict) and 'propertytype' in st and where(st)]
    assert place, f'{name}: nowhere to give {item}'
    run, i = place[-1]
    run.insert(i + 1, iff(f'got_{item}', [], [c('text', text=before), c('give_item', item={'item': item}), flag(f'got_{item}'), c('text', text=after)]))


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    texts = Texts(E.Scripts(B.DEFAULT_DECOMP).text)
    for key, path in (('kanto', HERE / 'kanto.json'), ('inside', B.INSIDE_MASTER)):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        m = json.loads(raw)
        layer = next(l for l in m['layers'] if l['name'] == 'interactions')
        objects = {o['name']: o for o in layer['objects']}
        nxt = B.next_id_fn(m)
        for name, (flagged, text) in LATER.items():
            if name in objects:
                later(objects[name], flagged, texts[text])
        for name, (master, at, sprite, facing, moves, text) in GOSSIPS.items():
            if master != key or name in objects:
                continue
            lavender = 'Lavender' in name
            layer['objects'].append(B.obj(nxt(), name, 'npc', *at, {
                'facing-direction': facing, **({'move': True, 'move-radius-x': 1, 'move-radius-y': 0, 'move-rate': 1800} if moves else {}),
                'only_if': LAVENDER if lavender else when('eq', CHAMPION), 'overworld-texture': sprite, 'text': texts[text]}))
            if lavender:                             # one only_if can't ask for the town and the flag
                trigger = on_load(f'{name}Comes', [iff(CHAMPION, [], gone(name))], LAVENDER)
                x, y = at
                layer['objects'].append(B.obj(nxt(), trigger[0], 'trigger', x, y, trigger[6]))
        if key == 'kanto':
            gift(objects, 'CeruleanRival', 'fame_checker', texts['CeruleanCity_Text_OhRightLittlePresentAsFavor'],
                 texts['CeruleanCity_Text_ExplainFameCheckerSmellYa'],
                 lambda st: st['propertytype'] == 'cmd-if_flag' and 'cmd-start_battle' in json.dumps(st))
            teacher = next(n for n, o in objects.items() if any('"tutorial": true' in json.dumps(p) for p in o.get('properties', [])))
            gift(objects, teacher, 'teachy_tv', texts['ViridianCity_Text_ThatWasEducationalTakeThis'],
                 texts['ViridianCity_Text_WatchThatToLearnBasics'],
                 lambda st: st['value'].get('tutorial') is True)
            print('TEACHY TV from', teacher)
        text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(path.name, 'written' if text != raw else 'unchanged')


if __name__ == '__main__':
    main()
