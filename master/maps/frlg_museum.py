#!/usr/bin/env python3
"""
Pewter Museum 1F (data/maps/PewterCity_Museum_1F/scripts.inc): the clerk who sells the ¥50 ticket, the scientist who
gives the OLD AMBER, the OLD AMBER itself, the SEISMIC TOSS tutor and the two fossils.

Their scripts branch on specials, facing and variables, so the event importer can't read them.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the master as it is, without
rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_museum.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAP = 'PewterCity_Museum_1F'
FEE = 50


# The events of the objects() below, which the importer leaves alone.
PLACED = {f'{MAP}_EventScript_{s}' for s in ('Scientist1', 'OldAmberScientist', 'OldAmber', 'SeismicTossTutor',
                                             'AerodactylFossil', 'KabutopsFossil')}


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _text(*pages):
    return _c('text', text='\n\n'.join(pages))


def _look(direction):
    # The schema's class for `look` is cmd-look-npc.
    return {**_c('look', direction=direction, target='player'), 'propertytype': 'cmd-look-npc'}


def _unless(flag):
    return {'comparison': 'eq', 'key': flag, 'type': 'flag', 'value': [{'type': 'string', 'value': 'false'}]}


ENJOY = [_text('Please enjoy yourself.')]
BACK_WAY = [_c('yes_no', text="You can't sneak in the back way!\nNice try, kid, but no.\n\n"
                              'Oh, whatever!\nDo you know what AMBER is?',
               yes=[_text('AMBER contains the genetic matter\nof ancient POK{e}MON.',
                          "There's a LAB somewhere trying to\nresurrect POK{e}MON from AMBER.")],
               no=[_text('AMBER is actually sap, that gooey\nstuff that oozes from trees.',
                         'The ancient sap fossilized over\ntime to become rock-hard AMBER.')])]
CLERK = [_c('if_facing', direction='right', target='player', then=ENJOY, **{'else': BACK_WAY})]


def _entry(steps):
    """The player steps up to the entrance, `steps` tiles from the counter."""
    leave = _c('move_player', path=['down'])
    pay = [
        *([_c('move_player', path=['right'] * steps)] if steps else []),
        _look('right'),
        _c('play_sound', key='shop'),
        _c('take_money', amount=FEE),
        _text('Right, ¥50!\nThank you!'),
        _c('set_flag', key='pewter_museum_ticket', value=True),
    ]
    return [
        _look('right'),
        _c('yes_no', text="Yes, yes.\nIt's ¥50 for a child's ticket.\n\nWould you like to come in?",
           no=[_text('Come again!'), leave],
           yes=[_c('if_money', amount=FEE, then=pay, **{'else': [_text("You don't have enough money."), leave]})]),
    ]


CHECKED = [_text('Ssh!\nGet the OLD AMBER checked!')]


def _amber(loc):
    return [_c('if_flag', key='got_old_amber', value='true', then=CHECKED, **{'else': [
        _text('Ssh! Listen, I need to share a\nsecret with someone.',
              'I think that this chunk of AMBER\ncontains POK{e}MON DNA!',
              'It would be a shattering scientific\nbreakthrough if POK{e}MON could be\nresurrected from it.',
              'But, my colleagues just ignore\nwhat I have to say.',
              'So, I have a favor to ask!',
              'I want you to get this examined at\na POK{e}MON LAB somewhere.'),
        _c('set_flag', key='got_old_amber', value=True),
        _c('remove_npc', name=f'{loc}OldAmber'),
        _c('give_item', item='old_amber'),
        *CHECKED,
    ]})]


TAUGHT = [_text("I hope you won't toss in the towel.\nKeep it up.")]
DECLINED = [_text("Is that so?\nI'm sure you'll be back for it.")]
TUTOR = [_c('if_flag', key='tutor_seismic_toss', value='true', then=TAUGHT, **{'else': [
    _c('yes_no', text='The secrets of space…\nThe mysteries of earth…\n\n'
                      'There are so many things about\nwhich we know so little.\n\n'
                      'But that should spur us to study\nharder, not toss in the towel.\n\n'
                      'The only thing you should toss…\n\n'
                      'Well, how about SEISMIC TOSS?\nShould I teach that to a POK{e}MON?',
       no=DECLINED,
       yes=[_c('yes_no', text='This move can be learned only\nonce. Is that okay?',
               no=DECLINED,
               yes=[_c('pokemon_service', service='move_tutor', move='Seismic Toss', flag='tutor_seismic_toss',
                       text='Which POK{e}MON wants to learn\nSEISMIC TOSS?'),
                    _c('if_flag', key='tutor_seismic_toss', value='true', then=TAUGHT, **{'else': DECLINED})])]),
]})]


def _npc(texture, facing, **props):
    return {'overworld-texture': texture, 'facing-direction': facing, **props}


def objects(n, fm):
    """[(name, type, x, y, w, h, props)] for FRLG map `n`, in `fm`'s tiles, as frlg_puzzles.objects has them."""
    if n != MAP:
        return []
    import frlg_puzzles as P
    loc = P.loc_name(n)
    px, py = fm.pad
    talk = {'script-repeatable': True}
    out = [(f'{loc}Entry{i}', 'trigger', px + x, py + 5, 1, 1,
            {'trigger': 'enter', 'only_if': _unless('pewter_museum_ticket'), 'script': _entry(14 - x), **talk})
           for i, x in enumerate((12, 13, 14), 1)]
    out += [
        (f'{loc}Clerk', 'npc', px + 16, py + 5, 1, 1, _npc('worker_m', 'left', script=CLERK, **talk)),
        (f'{loc}AmberScientist', 'npc', px + 21, py + 3, 1, 1, _npc('scientist', 'down', script=_amber(loc), **talk)),
        (f'{loc}OldAmber', 'npc', px + 22, py + 3, 1, 1,
         _npc('old_amber', 'down', only_if=_unless('got_old_amber'), **talk,
              script=[_text('There is a beautiful piece of\nAMBER in a clear gold color.')])),
        (f'{loc}Tutor', 'npc', px + 26, py + 7, 1, 1, _npc('scientist', 'right', script=TUTOR, **talk)),
        (f'{loc}Aerodactyl', 'sign', px + 4, py + 4, 1, 1,
         {'text': 'AERODACTYL Fossil\nA primitive and rare POK{e}MON.'}),
        (f'{loc}Kabutops', 'sign', px + 4, py + 7, 1, 1,
         {'text': 'KABUTOPS Fossil\nA primitive and rare POK{e}MON.'}),
    ]
    return out


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_puzzles as P
    fm = F.Decomp(str(B.DEFAULT_DECOMP)).load_map(MAP)
    loc = P.loc_name(MAP)
    m = P.MasterText(B.INSIDE_MASTER)
    ox, oy = P.offset(m, loc, fm)
    m.drop(f'{loc}Sign')   # the importer's sign on the OLD AMBER's tile
    for name, otype, x, y, w, h, props in objects(MAP, fm):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
