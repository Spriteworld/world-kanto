#!/usr/bin/env python3
"""
FRLG's Safari Zone entrance (data/maps/FuchsiaCity_SafariZone_Entrance/scripts.inc): the attendant who takes ¥500 and
starts the Safari game, who sees the player out when it's over or when they leave early, and the one who explains it.

Their scripts are movements, specials and map-frame checks, so the event importer can't read them; here they are
triggers and an NPC with our commands (docs/scriptables.md `safari_start`, `safari_end` and the flag `safari_game`).

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the master as it is, without
rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_safari.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAP = 'FuchsiaCity_SafariZone_Entrance'
FEE = 500


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _text(*pages):
    return _c('text', text='\n\n'.join(pages))


def _walk(x, y):
    return _c('move_player', x=x, y=y)


def _only_if(status):
    return {'comparison': 'eq', 'key': 'safari_game', 'type': 'flag', 'value': [{'type': 'string', 'value': status}]}


# FRLG script → our `script`
SCRIPTS = {
    MAP + '_EventScript_InfoAttendant': [
        _c('yes_no', text='Hi! Is it your first time here at\nthe SAFARI ZONE?',
           no=[_text("Sorry, you're a regular here!")],
           yes=[_text('The SAFARI ZONE actually has\nfour zones in it.',
                      'Each zone has different kinds of\nPOK{e}MON, even some rare ones.',
                      'Use the supplied SAFARI BALLS to\ncatch them.',
                      'You can also throw BAIT or ROCKS\nbesides the SAFARI BALLS.',
                      'If you throw BAIT, the POK{e}MON\nbecomes less likely to flee, but\nharder to catch.',
                      'If you throw ROCKS, the POK{e}MON\nbecomes more likely to flee, but\neasier to catch.',
                      "When you run out of time or SAFARI\nBALLS, it's game over for you!")])],
}


def _entry(x, y):
    """Stepping up to the counter at (x, y): the way in is the door at (4, 1), from the tile below it, which is also
    where the player is brought back to."""
    back = _walk(x, y + 1)
    enter = [
        _c('take_money', amount=FEE),
        _text("That'll be ¥500, please!", 'We only use a special kind of \nPOK{e} BALLS here.'),
        _c('play_sound', key='level_up'),
        _text('{player} received 30 SAFARI BALLS\nfrom the attendant.'),
        _text("We'll call you on the PA when you\nrun out of time or SAFARI BALLS.",
              "Well, I'll wish you the best of\nluck!"),
        *([_walk(x, 2)] if x != 4 else []),   # up, then across: not over the other tiles' triggers
        _walk(4, 2),
        _c('safari_start'),
        _walk(4, 1),   # the warp there takes over
    ]
    pay = _c('if_money', amount=FEE, then=enter, **{'else': [_text('Oops!\nNot enough money!'), back]})
    return [
        _text('Welcome to the SAFARI ZONE!'),
        # The schema's class for `look` is cmd-look-npc.
        {**_c('look', direction='right', target='player'), 'propertytype': 'cmd-look-npc'},
        _c('yes_no', text='For just ¥500, you can play the\nSAFARI GAME.\n\n'
                          'You can roam the wide-open safari\nand catch what you like.\n\n'
                          'Would you like to play?',
           no=[_text('Okay.\nPlease come again!'), back],
           yes=[_c('if_flag', key='pokemon_room', value='true', then=[pay],
                   **{'else': [_text('Excuse me!\nYour PC BOX is full.'), back]})]),
    ]


OUT = [_walk(4, 4), _c('safari_end')]


def objects(n, fm):
    """[(name, type, x, y, w, h, props)] for FRLG map `n`, in `fm`'s tiles, as frlg_puzzles.objects has them."""
    if n != MAP:
        return []
    import frlg_events as E
    import frlg_puzzles as P
    loc = P.loc_name(n)
    px, py = fm.pad
    out = [(f'{loc}Entry{i}', 'trigger', px + x, py + y, 1, 1,
            {'trigger': 'enter', 'only_if': _only_if('none'), 'script': _entry(x, y)})
           for i, (x, y) in enumerate(((4, 3), (5, 3), (3, 3)), 1)]
    out.append((f'{loc}Over', 'trigger', px + 4, py, 1, 1,
                {'trigger': 'map_enter', 'only_if': _only_if('over'),
                 'script': [_text('Did you catch your fair share?\nCome again!'), *OUT]}))
    out.append((f'{loc}Early', 'trigger', px + 5, py, 1, 1,
                {'trigger': 'map_enter', 'only_if': _only_if('playing'),
                 'script': [_c('yes_no', text='Are you going to leave the\nSAFARI ZONE early?',
                               yes=[_text('Please return any SAFARI BALLS\nyou may have left.'), *OUT],
                               no=[_text('Good luck!'), _walk(4, 1)])]}))
    # The attendant at the counter has no script of their own: the triggers talk for them.
    for e in fm.json['object_events']:
        if e['script'] == '0x0':
            out.append((f'{loc}Attendant', 'npc', px + e['x'], py + e['y'], 1, 1, _npc(E, e)))
    return out


def _npc(E, e):
    return {'overworld-texture': E.GFX_TEXTURE[e['graphics_id'][len('OBJ_EVENT_GFX_'):]],
            **E.movement(e['movement_type'].removeprefix('MOVEMENT_TYPE_'), (e['movement_range_x'], e['movement_range_y']))}


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    fm = F.Decomp(str(B.DEFAULT_DECOMP)).load_map(MAP)
    loc = P.loc_name(MAP)
    m = P.MasterText(B.INSIDE_MASTER)
    ox, oy = P.offset(m, loc, fm)
    for name, otype, x, y, w, h, props in objects(MAP, fm):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    for e in fm.json['object_events']:
        script = SCRIPTS.get(e['script'])
        if script:
            m.put(loc + B.camel(e['graphics_id'][len('OBJ_EVENT_GFX_'):]), 'npc', ox + e['x'], oy + e['y'], 1, 1,
                  {**_npc(E, e), 'script': script, 'script-repeatable': True})
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
