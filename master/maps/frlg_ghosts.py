#!/usr/bin/env python3
"""
FRLG's Pokémon Tower ghosts, and how the player gets the SILPH SCOPE that sees through them:

- `ghosts` in the map-settings of the Tower's seven floors: without the scope everything wild there is a ghost
  (CheckSilphScopeInPokemonTower).
- The fog on floors 3 to 7 (their maps' WEATHER_FOG_HORIZONTAL).
- The ghost of CUBONE's mother in the way to 7F, on the two triggers of PokemonTower_6F.
- In the ROCKET HIDEOUT, Giovanni leaves once beaten and the SILPH SCOPE is there; the grunt drops the LIFT KEY, and
  says so.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_ghosts.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

HAUNTED = tuple(f'PokemonTower_{i}F' for i in range(1, 8))
FOGGY = HAUNTED[2:]   # 3F and up
FLOOR6, HIDEOUT = 'PokemonTower_6F', 'RocketHideout_B4F'
CALMED = 'calmed_marowak_ghost'
GIOVANNI, KEY_GRUNT = 'RocketHideoutBF4Giovanni', 'RocketHideoutBF4Grunt1'   # trainers placed by hand

# Item object → the trainer to beat before it is there.
DROPS = {'RocketHideoutBF4SilphScope': GIOVANNI, 'RocketHideoutBF4LiftKey': KEY_GRUNT}


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _flag(key, value):
    return {'comparison': 'eq', 'key': key, 'type': 'flag', 'value': [{'type': 'string', 'value': value}]}


def item_only_if(name):
    """When item object `name` is there, None for always."""
    return _flag(f'trainer_defeated_{DROPS[name]}', 'true') if name in DROPS else None


def marowak(texts):
    """PokemonTower_6F_EventScript_MarowakGhost. Not beaten (without the scope it can't be), the player steps back up."""
    def say(name):
        return _c('text', text=texts[f'{FLOOR6}_Text_{name}'])
    ivs = {k: 31 for k in ('hp', 'attack', 'defense', 'special-attack', 'special-defense', 'speed')}
    return [
        say('BeGoneIntruders'),
        _c('start_battle', type='wild', ghost=True,
           team=[{'species': 'marowak', 'level': 30, 'gender': 'FEMALE', 'nature': 'serious', 'ivs': ivs}]),
        _c('if_var', key='battle_result', value='won',
           then=[say('GhostWasCubonesMother'), _c('cry', species='marowak'),
                 say('MothersSpiritWasCalmed'), _c('set_flag', key=CALMED, value=True)],
           **{'else': [_c('move_player', path=['up'])]}),
    ]


def giovanni_leaves(texts):
    """What the hideout's Giovanni has besides his battle: beaten, he goes in the dark, and isn't there any more."""
    return {
        'only_if': _flag(f'trainer_defeated_{GIOVANNI}', 'false'),
        'post-defeat-script': [
            _c('text', text=texts[f'{HIDEOUT}_Text_GiovanniPostBattle']),
            _c('fade_out'), _c('remove_npc', name=f'trainer_{GIOVANNI}'), _c('fade_in')],
    }


def grunt_drops_key(texts):
    """What the grunt with the LIFT KEY says as the battle ends, besides whenever he's talked to again."""
    return {'post-defeat-script': [_c('text', text=texts[f'{HIDEOUT}_Text_Grunt1PostBattle'])]}


def objects(n, fm, texts):
    """[(name, type, x, y, w, h, props)] of the ghost's triggers, as frlg_puzzles.objects has them."""
    if n != FLOOR6:
        return []
    px, py = fm.pad
    return [(f'PokemonTowerF6Ghost{i}', 'trigger', px + e['x'], py + e['y'], 1, 1,
             {'trigger': 'enter', 'only_if': _flag(CALMED, 'false'), 'script': marowak(texts)})
            for i, e in enumerate(fm.json['coord_events'], 1)]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    m = P.MasterText(B.INSIDE_MASTER)
    for n in HAUNTED:
        m.add_setting(P.loc_name(n), 'ghosts', True)
        if n in FOGGY:
            m.add_setting(P.loc_name(n), 'weather_type', 'fog')
    fm = d.load_map(FLOOR6)
    ox, oy = P.offset(m, P.loc_name(FLOOR6), fm)
    for name, otype, x, y, w, h, props in objects(FLOOR6, fm, texts):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    for name in DROPS:
        m.add_props(name, {'only_if': item_only_if(name)})
    m.add_props(GIOVANNI, giovanni_leaves(texts))
    m.add_props(KEY_GRUNT, grunt_drops_key(texts))
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
