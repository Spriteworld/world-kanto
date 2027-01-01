#!/usr/bin/env python3
"""
What FireRed's story puts in the way around Saffron (and at Cinnabar's gym), and what beating TEAM ROCKET there changes:

- The guards in the four gates want the TEA (Route5_SouthEntrance … Route8_WestEntrance): one drink lets the player
  through them all. With the doors shuffled they let anyone by: the gates join up the rest of Kanto then.
- GIOVANNI in the SILPH CO. boardroom (SilphCo_11F): beaten, every ROCKET leaves the building and the city, and the
  people of Saffron and SILPH's receptionist come out again (`hide_saffron_rockets`).
- The ROCKET at SILPH CO.'s door: in front of it until Mr. Fuji is rescued, then asleep beside it (SaffronCity). With
  the doors shuffled, or the player on that tile as they come out, he stays beside it.
- The sailor at the S.S. ANNE's gangway asks for the S.S. TICKET (VermilionCity). The ship never
  leaves, although FireRed's does.
- CINNABAR GYM's door is locked until the player has the SECRET KEY (CinnabarIsland). With the doors shuffled, or
  BLAINE already beaten (a save from before the lock), it opens.

build_kanto_frlg.py uses this. Run it by itself to put it in the masters as they are, without rebuilding them. Name the
maps to do only those: a rerun of VermilionCity puts back the ferry's old harbors (frlg_sevii_south.py changes them).

    python3 worlds/kanto/master/maps/frlg_saffron.py [CinnabarIsland ...] && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

from frlg_gamecorner import _c, _flag  # noqa: E402
import frlg_sevii as V  # noqa: E402

FREED = 'hide_saffron_rockets'
GUARDS = 'guards_got_tea'
SILPH = 'SilphCo_11F'
BOSS = 'SilphCoF11Giovanni'
BOSS_CONST = 'TRAINER_BOSS_GIOVANNI_2'
DOOR_GUARD = 'SaffronCityRocketM6'     # as build_kanto_frlg.py names him
CITY, PORT, ISLAND = 'SaffronCity', 'VermilionCity', 'CinnabarIsland'

# gate: (which way the guard is, the step back the player takes)
GATES = {
    'Route5_SouthEntrance': ('left', 'up'),
    'Route6_NorthEntrance': ('right', 'down'),
    'Route7_EastEntrance': ('up', 'left'),
    'Route8_WestEntrance': ('up', 'right'),
}
SILPH_MAPS = [f'SilphCo_{i}F' for i in range(1, 12)]
OUTDOOR_MAPS = [CITY, PORT, ISLAND]


def _enter(name, x, y, only_if, script):
    return (name, 'trigger', x, y, 1, 1, {'trigger': 'enter', 'only_if': only_if, 'script': script, 'script-repeatable': True})


def _gate(n, fm, texts):
    import frlg_puzzles as P
    guard, back = GATES[n]
    at = next(o for o in fm.json['object_events'] if o['script'] == f'{n}_EventScript_Guard')

    def say(name):
        return _c('text', text=texts[f'{n}_Text_{name}'])
    out = []
    for i, e in enumerate(fm.json['coord_events'], 1):
        # Up to the guard, but for the counter between them.
        steps = abs(e['x'] - at['x']) + abs(e['y'] - at['y']) - 2
        out.append(_enter(f'{P.loc_name(n)}Guard{i}', e['x'], e['y'], _flag(GUARDS, 'false'), [_c('if_flag', key='doors_shuffled', value='false', then=[
            _c('look-npc', direction=guard),
            _c('if_has_item', item='tea', then=[
                _c('remove_item', item='tea'), say('ThatTeaLooksTasty'),
                *([_c('move_player', path=[guard] * steps)] if steps else []),
                say('ThanksIllShareTeaWithGuards'), _c('set_flag', key=GUARDS, value=True),
            ], **{'else': [say('ThirstyOnGuardDuty'), _c('move_player', path=[back])]})], **{'else': []})]))
    return out


def _boss(texts):
    """GIOVANNI but for his team: beaten, he and his two go in the dark."""
    import frlg_events as E

    def text(name):
        return texts[f'{SILPH}_Text_{name}']
    leaves = [
        _c('text', text=text('GiovanniPostBattle')), _c('fade_out'),
        *[_c('remove_npc', name=f'trainer_{who}') for who in (BOSS, 'SilphCoF11Grunt', 'SilphCoF11Grunt1')],
        _c('set_flag', key=FREED, value=True), _c('fade_in')]
    return {
        **E.look('GIOVANNI', 'TRAINER_PIC_LEADER_GIOVANNI'), 'trainer-name': 'Giovanni', 'encounter-music': 'rocket',
        'facing-direction': 'right', 'seen-radius': 0, 'use-ai': 'gym_leader', 'only_if': _flag(FREED, 'false'),
        'text-intro': text('GiovanniIntro'), 'text-defeated': text('GiovanniDefeat'),
        'text-post-defeat': text('GiovanniPostBattle'), 'post-defeat-script': leaves, 'post-defeat-talk-script': leaves}


def _boardroom(fm, texts):
    import build_kanto_frlg as B
    import frlg_events as E
    at = next(o for o in fm.json['object_events'] if o['graphics_id'] == 'OBJ_EVENT_GFX_GIOVANNI')
    return [
        (BOSS, 'trainer', at['x'], at['y'], 1, 1, {
            **_boss(texts), 'trainer-pokemon': E.Trainers(B.DEFAULT_DECOMP).team(BOSS_CONST)}),
        *[_enter(f'{BOSS}Trigger{i}', e['x'], e['y'], _flag(FREED, 'false'), [_c('fight_trainer', trainer=BOSS)])
          for i, e in enumerate(fm.json['coord_events'], 1)]]


def scripts(texts):
    """{FRLG script: our `script`}, as frlg_gifts.scripts has them."""
    def say(name):
        return _c('text', text=texts[f'{CITY}_Text_{name}'])
    return {f'{CITY}_EventScript_DoorGuardGrunt': [
        _c('if_flag', key='rescued_mr_fuji', value='true', then=[say('HesTakingASnooze')], **{'else': [say('ImASecurityGuard')]})]}


def _door_guard(fm):
    """Moves the guard in front of the door as the player gets to the city (SaffronCity_EventScript_MoveDoorGuardGrunt)."""
    door = next(w for w in fm.json['warp_events'] if w['dest_map'] == 'MAP_SILPH_CO_1F')
    front = 'SilphCoF1W0Out'
    return [(f'{DOOR_GUARD}Moves', 'trigger', door['x'], door['y'] - 1, 1, 1, {
        'trigger': 'map_enter', 'background': True, 'only_if': _flag('rescued_mr_fuji', 'false'), 'script-repeatable': True, 'script': [
            _c('if_flag', key='doors_shuffled', value='false', then=[
                _c('if_flag', key=FREED, value='false', then=[
                    _c('if_npc_at', name='player', anchor=front, then=[], **{'else': [
                        _c('warp_npc', character=DOOR_GUARD, anchor=front)]}),
                ], **{'else': []})], **{'else': []})]})]


def _civilians(n, fm, scripts):
    """The people who stay in until TEAM ROCKET is gone."""
    import build_kanto_frlg as B
    import frlg_events as E
    import frlg_puzzles as P
    out = []
    for o in fm.json['object_events']:
        if o['flag'] != 'FLAG_HIDE_SAFFRON_CIVILIANS':
            continue
        gfx = o['graphics_id'].removeprefix('OBJ_EVENT_GFX_')
        look = {'overworld-texture': E.GFX_TEXTURE[gfx]} if gfx in E.GFX_TEXTURE else \
            {'texture': str(E.species_numbers(B.DEFAULT_DECOMP)[gfx])}
        out.append((P.loc_name(n) + 'Civilian' + B.camel(gfx), 'npc' if gfx in E.GFX_TEXTURE else 'pkmn', o['x'], o['y'], 1, 1, {
            **look, 'text': scripts.first_text(o['script']), 'only_if': _flag(FREED, 'true'),
            **E.movement(o['movement_type'].removeprefix('MOVEMENT_TYPE_'),
                         (int(o['movement_range_x']), int(o['movement_range_y'])))}))
    return out


def _gangway(fm, texts):
    def say(name):
        return _c('text', text=texts[f'{PORT}_Text_{name}'].replace('{FONT_NORMAL}', '').replace('{FONT_MALE}', ''))
    at = next(o for o in fm.json['object_events'] if o['script'] == f'{PORT}_EventScript_FerrySailor')
    sailor = f'{PORT}FerrySailor'
    check = [_c('if_facing', direction='down', then=[   # coming back up from the ship, nobody asks
        _c('look-npc', target=sailor, direction='left'), _c('look-npc', direction='right'), say('DoYouHaveATicket'),
        _c('if_flag', key='got_ss_ticket', value='true', then=[say('FlashedSSTicket')],
           **{'else': [say('DontHaveNeededSSTicket'), _c('move_player', path=['up'])]}),
    ], **{'else': []})]
    tiles = [e for e in fm.json['coord_events'] if '_CheckTicket' in e['script']]
    return [
        (sailor, 'npc', at['x'], at['y'], 1, 1, {
            'overworld-texture': 'sailor', 'facing-direction': 'up', 'script-repeatable': True, 'script': V.ferry_from_vermilion(texts, [say('WelcomeToTheSSAnne')])}),
        *[(f'{sailor}Ticket{i}', 'trigger', e['x'], e['y'], 1, 1, {'trigger': 'enter', 'script': check, 'script-repeatable': True})
          for i, e in enumerate(tiles, 1)]]


def _gym_door(fm, texts):
    """The tile in front of the gym's door (CinnabarIsland_EventScript_GymDoorLocked)."""
    at = next(e for e in fm.json['coord_events'] if e['script'].endswith('_GymDoorLocked'))
    return [_enter('CinnabarGymDoorLocked', at['x'], at['y'], _flag('has_volcanobadge', 'false'), [
        _c('if_flag', key='doors_shuffled', value='false', then=[
            _c('if_has_item', item='secret_key', then=[], **{'else': [
                _c('look-npc', direction='up'), _c('text', text=texts[f'{ISLAND}_Text_DoorIsLocked']),
                _c('move_player', path=['down'])]}),
        ], **{'else': []})])]


def objects(n, fm, scripts):
    """[(name, type, x, y, w, h, props)] for FRLG map `n`, in `fm`'s tiles, as frlg_puzzles.objects has them."""
    found = _gate(n, fm, scripts.text) if n in GATES else _gangway(fm, scripts.text) if n == PORT else \
        _gym_door(fm, scripts.text) if n == ISLAND else \
        [*(_boardroom(fm, scripts.text) if n == SILPH else _door_guard(fm) if n == CITY else []), *_civilians(n, fm, scripts)] if n in (*SILPH_MAPS, CITY) else []
    px, py = fm.pad if n not in OUTDOOR_MAPS else (0, 0)
    return [(name, otype, px + x, py + y, *rest) for name, otype, x, y, *rest in found]


def rocket(flag):
    """What anyone FRLG hides with `flag` has besides: the ROCKETS of SILPH and the city leave with their BOSS."""
    return {'only_if': _flag(FREED, 'false')} if flag in ('FLAG_HIDE_SILPH_ROCKETS', 'FLAG_HIDE_SAFFRON_ROCKETS') else {}


def main():
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    decomp = E.Scripts(B.DEFAULT_DECOMP)
    scripts_of_city = scripts(decomp.text)
    out = P.MasterText(B.OUTDOOR_MASTER)
    masters = [out, P.MasterText(B.DUNGEON_MASTER), P.MasterText(B.INSIDE_MASTER)]
    outdoor = B.Outdoor(d, out.data)
    for n in sys.argv[1:] or (*GATES, *SILPH_MAPS, *OUTDOOR_MAPS):
        fm = d.load_map(n)
        m = out if n in OUTDOOR_MAPS else next(m for m in masters if m.location(P.loc_name(n)))
        ox, oy = outdoor.offset(n) if n in OUTDOOR_MAPS else P.offset(m, P.loc_name(n), fm)
        for name, otype, x, y, w, h, props in objects(n, fm, decomp):
            m.put(name, otype, ox + x, oy + y, w, h, props)
        if n == CITY:
            at = next(o for o in fm.json['object_events'] if o['script'] == f'{CITY}_EventScript_DoorGuardGrunt')
            m.put(DOOR_GUARD, 'npc', ox + at['x'], oy + at['y'], 1, 1, {
                'overworld-texture': E.GFX_TEXTURE['ROCKET_M'], 'script': scripts_of_city[at['script']], 'script-repeatable': True,
                'facing-direction': 'down', **rocket(at['flag'])})
        # SILPH's ROCKETS, whoever placed them: the trainer on the tile.
        at = {(int(o['x']) // 32, int(o['y']) // 32): o['name']
              for l in m.data['layers'] for o in l.get('objects', []) if o['type'] == 'trainer'}
        for o in fm.json['object_events'] if n in SILPH_MAPS else []:
            props = rocket(o['flag'])
            if props and 'GIOVANNI' not in o['graphics_id']:
                m.add_props(at[ox + fm.pad[0] + o['x'], oy + fm.pad[1] + o['y']], props)
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
