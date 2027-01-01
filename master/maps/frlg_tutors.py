#!/usr/bin/env python3
"""
FRLG's move tutors (data/scripts/move_tutors.inc) that stand on their own: each teaches one POKéMON one move, once.
COPYCAT teaches MIMIC for a POKé DOLL (data/maps/SaffronCity_CopycatsHouse_2F/scripts.inc).

The other tutors are with the rest of their maps: SEISMIC TOSS in frlg_museum.py, EXPLOSION, SWORDS DANCE, BODY SLAM and
Cape Brink's three in the frlg_sevii files.

build_kanto_frlg.py uses this. Run it by itself to put them in the masters as they are, without rebuilding them:

    python3 worlds/kanto/master/maps/frlg_tutors.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

from frlg_gamecorner import _c  # noqa: E402

COPYCAT = 'SaffronCity_CopycatsHouse_2F'

# map: [(the texts' stem, move)]
TUTORS = {
    'Route4': [('MegaPunch', 'mega_punch'), ('MegaKick', 'mega_kick')],
    'ViridianCity': [('DreamEater', 'dream_eater')],
    'CeladonCity': [('Softboiled', 'softboiled')],
    'FuchsiaCity': [('Substitute', 'substitute')],
    'CeladonCity_DepartmentStore_3F': [('Counter', 'counter')],
    'CinnabarIsland_PokemonLab_ResearchRoom': [('Metronome', 'metronome')],
    'RockTunnel_B1F': [('RockSlide', 'rock_slide')],
    'SilphCo_2F': [('ThunderWave', 'thunder_wave')],
    'VictoryRoad_2F': [('DoubleEdge', 'double_edge')],
    COPYCAT: [('Mimic', 'mimic')],
}
OUTDOOR_MAPS = ['Route4', 'ViridianCity', 'CeladonCity', 'FuchsiaCity']


def _event(n, stem):
    return f'{n}_EventScript_Copycat' if stem == 'Mimic' else f'{n}_EventScript_{stem}Tutor'


# The events of the objects() below, which the importer leaves alone.
PLACED = {_event(n, stem) for n, tutors in TUTORS.items() for stem, _ in tutors}


def _if(key, then, other, value='true'):
    return _c('if_flag', key=key, value=value, then=then, **{'else': other})


def _teach(texts, stem, move, taught, paid=()):
    """Asks, asks again since it is only once, and teaches; `paid` runs once a POKéMON has learned it."""
    def ask(key, yes):
        return _c('yes_no', text=texts[key], yes=yes, no=declined)
    flag = f'tutor_{move}'
    declined = [_c('text', text=texts[f'Text_{stem}Declined'])]
    return ask(f'Text_{stem}Teach', [ask('Text_MoveCanOnlyBeLearnedOnce', [
        _c('pokemon_service', service='move_tutor', move=move, flag=flag, text=texts[f'Text_{stem}WhichMon']),
        _if(flag, [*paid, *taught], declined)])])


def script(texts, stem, move):
    if stem != 'Mimic':
        taught = [_c('text', text=texts[f'Text_{stem}Taught'])]
        return [_if(f'tutor_{move}', taught, [_teach(texts, stem, move, taught)])]

    def by_gender(key):
        return _if('player_gender', [_c('text', text=texts[f'{key}Female'])], [_c('text', text=texts[f'{key}Male'])], 'female')
    taught = [by_gender('Text_MimicTaught')]
    return [_if('tutor_mimic', taught, [_c('if_has_item', item='poke_doll', then=[
        _teach(texts, stem, move, taught, [_c('remove_item', item='poke_doll')])],
        **{'else': [by_gender(f'{COPYCAT}_Text_MimickingFavoriteHobby')]})])]


def objects(n, fm, texts):
    """[(name, type, x, y, w, h, props)] for FRLG map `n`, in `fm`'s tiles."""
    import frlg_events as E
    import frlg_puzzles as P
    px, py = fm.pad if n not in OUTDOOR_MAPS else (0, 0)
    out = []
    for stem, move in TUTORS.get(n, []):
        o = next(o for o in fm.json['object_events'] if o.get('script') == _event(n, stem))
        name = P.loc_name(n) + ('Copycat' if stem == 'Mimic' else f'{stem}Tutor')
        out.append((name, 'npc', px + o['x'], py + o['y'], 1, 1, {
            'overworld-texture': E.GFX_TEXTURE[o['graphics_id'].replace('OBJ_EVENT_GFX_', '')],
            **E.movement(o['movement_type'].replace('MOVEMENT_TYPE_', ''), (o['movement_range_x'], o['movement_range_y'])),
            'script': script(texts, stem, move), 'script-repeatable': True}))
    return out


def main():
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    out = P.MasterText(B.OUTDOOR_MASTER)
    masters = [out, P.MasterText(B.DUNGEON_MASTER), P.MasterText(B.INSIDE_MASTER)]
    outdoor = B.Outdoor(d, out.data)
    for n in TUTORS:
        fm = d.load_map(n)
        m = out if n in OUTDOOR_MAPS else next(m for m in masters if m.location(P.loc_name(n)))
        ox, oy = outdoor.offset(n) if n in OUTDOOR_MAPS else P.offset(m, P.loc_name(n), fm)
        for name, otype, x, y, w, h, props in objects(n, fm, texts):
            m.put(name, otype, ox + x, oy + y, w, h, props)
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
