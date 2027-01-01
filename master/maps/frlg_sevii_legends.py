"""
The special places of the Sevii Islands: Navel Rock (LUGIA, HO-OH), Birth Island (DEOXYS) and Trainer Tower.

A legendary that is caught is gone for good, like one that beat the player; one that was beaten or run from "flew away",
and is back once the POKéMON LEAGUE is won again (`HALL_OF_FAME` clears the flags, as FRLG's hall_of_fame.inc).

Trainer Tower has FRLG's four challenges with its own TRAINERS (src/trainer_tower_sets.c), at the level of the party's
strongest. `tower_<mode>` is the challenge the player is on, `tower_floor_<n>` a floor cleared in it; the lobby forgets
both. The clock runs from the desk to the OWNER on the roof; `tower_record_<mode>` keeps the best time of each. Different
from FRLG: the OWNER gives each challenge's prize once (`tower_prize_<mode>`).
"""
import re

import frlg_events as E
import frlg_marts
from frlg_script import (bang, bgm, c, enter, face, flag, gone, give, gvar, iff, ifg, ifv, look, of, on_load, sign, sound, spot, texture,
                         wait, walk, when)


def _battle(species, name, level, key, npc):
    """The battle and what becomes of it. `<key>_done`: caught, or it beat the player; `<key>_flew`: beaten or run from."""
    fled = [c('text', text=f'The {name} flew away!'), flag(f'{key}_flew')]
    return [flag(f'{key}_done'), c('start_battle', type='wild', can_lose=False, team=[
        {'propertytype': 'trainer-pokemon', 'type': 'class', 'value': {'species': species, 'level': level}}]), *gone(npc),
        *[ifv('battle_result', how, [flag(f'{key}_done', False), *fled]) for how in ('won', 'run')]]


def _legend(name, x, y, number, facing, key, script=None):
    # `cry`: the scripts play it themselves, at the right moment.
    return (name, 'pkmn', x, y, 1, 1, {'texture': str(number), 'facing-direction': facing, 'cry': False,
                                       'only_if': when('nin', f'{key}_done', f'{key}_flew'), 'script': script or []})


def _lugia(k, fm):
    o = k.event(fm, 'Lugia')
    return [_legend('NavelRockLugia', o['x'], o['y'], 249, 'down', 'lugia', [
        face('NavelRockLugia', 'player'), sound('thunder2'), wait(500), sound('thunder2'), wait(1000), c('cry', species='249'), wait(1200),
        *_battle(249, 'LUGIA', 70, 'lugia', 'NavelRockLugia')])]


def _ho_oh(k, fm):
    px, py = fm.pad
    free = when('nin', 'ho_oh_done', 'ho_oh_flew')
    return [
        _legend('NavelRockHoOh', px + 9, py + 6, 250, 'down', 'ho_oh'),
        enter('NavelRockHoOhComes', px + 9, py + 12, [iff('ho_oh_done', [], [iff('ho_oh_flew', [], [
            look('player', 'up'), wait(600), c('cry', species='250'), wait(1200), walk('NavelRockHoOh', 'down*5', speed=2), wait(300),
            *_battle(250, 'HO-OH', 70, 'ho_oh', 'NavelRockHoOh')])])], free)]


# Where the stone goes, touch by touch (field_specials.c sDeoxysCoords); touched at the last one, it breaks.
STONE = ((15, 12), (11, 14), (15, 8), (19, 14), (12, 11), (18, 11), (15, 14), (11, 14), (19, 14), (15, 15), (15, 10))
# The most steps from one touch to the next (sStoneStepCounts); with more, the stone is back where it began.
STEPS = (4, 8, 8, 8, 4, 4, 4, 6, 3, 3)


def _deoxys(k, fm):
    (px, py), stone, mon = fm.pad, 'BirthIslandStone', 'BirthIslandDeoxys'
    k.event(fm, 'Triangle')
    at = [(px + x, py + y) for x, y in STONE]
    awake = [
        sound('hit_strong'), *gone(stone), bgm('encounter_rival'),
        c('spawn_pkmn', name=mon, texture='386', anchor='BirthIslandDeoxysComes', facing='down'),
        look('player', 'up'), c('move_npc', character=mon, anchor='BirthIslandDeoxysLands', speed=2, noclip=True), wait(300), c('cry', species='386'), wait(1200),
        *_battle(386, 'DEOXYS', 30, 'deoxys', mon), bgm()]
    return [
        on_load('BirthIslandStart', [c('set_var', key='birth_stone', value='0')], background=True),
        (stone, 'npc', *at[0], 1, 1, {'overworld-texture': 'birth_island_stone', 'facing-direction': 'down', 'script-repeatable': True,
                                      'only_if': when('nin', 'deoxys_done', 'deoxys_flew'), 'script': _stone_steps(stone, len(at), awake)}),
        spot('BirthIslandDeoxysComes', px + 15, py + 3), spot('BirthIslandDeoxysLands', px + 15, py + 10),
        *[spot(f'BirthIslandStone{i}', *xy) for i, xy in enumerate(at)]]


def _stone_steps(stone, count, awake):
    """The touches, first to last: `birth_stone` counts them."""
    def goes(i, look_like, noise):
        return [c('set_var', key='birth_stone', value=str(i)), sound(noise), texture(stone, look_like),
                c('move_npc', character=stone, anchor=f'BirthIslandStone{i}', speed=16, noclip=True, through_people=True),
                c('count_start', key='birth_steps', of='steps')]

    def in_time(i, then):
        return [ifg('birth_walked', str(STEPS[i - 2]), goes(0, 'birth_island_stone', 'warp_out'), then, 'gt')] if i > 1 else then
    script = in_time(count, awake)
    for i in range(count - 1, 0, -1):
        script = [ifv('birth_stone', str(i - 1), in_time(i, goes(i, f'birth_island_stone_{i}', 'warp_in')), script)]
    return [c('count_read', key='birth_steps', of='steps', to='birth_walked'), *script]


HALL_OF_FAME = [flag(f'{key}_flew', False) for key in ('lugia', 'ho_oh', 'deoxys')]


# ── Trainer Tower ───────────────────────────────────────────────────────────

FLOORS = 8
MODES = ('single', 'double', 'knockout', 'mixed')
NO_RECORD = '3599.99'       # seconds: 59 min. 59.99 sec.
# trainer_tower.c: which of a TRAINER's six POKéMON fight on which floor.
MONS = {
    'SINGLE': ((0, 2), (1, 3), (2, 4), (3, 5), (4, 1), (5, 2), (0, 3), (1, 4)),
    'DOUBLE': ((0, 1), (1, 3), (2, 0), (3, 4), (4, 2), (5, 2), (0, 3), (1, 5)),
    'KNOCKOUT': ((0, 2, 4), (1, 3, 5), (2, 3, 1), (3, 4, 0), (4, 1, 2), (5, 0, 3), (0, 5, 2), (1, 4, 5)),
}
STANDS = {'SINGLE': ((15, 13, 'left'),), 'DOUBLE': ((10, 10, 'down'), (11, 10, 'down')),
          'KNOCKOUT': ((15, 13, 'left'), (10, 10, 'down'), (10, 16, 'up'))}


class Tower:
    """src/trainer_tower_sets.c, as far as our battles can use it."""

    def __init__(self, root):
        self.src = (root / 'src' / 'trainer_tower_sets.c').read_text()
        code = (root / 'src' / 'trainer_tower.c').read_text()
        self.gfx = {f: (g,) for g, f in re.findall(r'\{OBJ_EVENT_GFX_(\w+),\s*FACILITY_CLASS_(\w+),', code)}
        self.gfx.update({f: (a, b) for a, b, f in re.findall(r'\{OBJ_EVENT_GFX_(\w+),\s*OBJ_EVENT_GFX_(\w+),\s*FACILITY_CLASS_(\w+),', code)})
        self.pics = dict(re.findall(r'\[FACILITY_CLASS_(\w+)\]\s*= (TRAINER_PIC_\w+)', (root / 'src/data/pokemon/trainer_class_lookups.h').read_text()))
        self.words, tables = {}, {}
        for f in (root / 'src/data/easy_chat').glob('easy_chat_group_*.h'):
            s = f.read_text()
            named = dict(re.findall(r'(sEasyChatWord_\w+)\[\] = _\("([^"]*)"\)', s))
            tables[f.stem.removeprefix('easy_chat_group_')] = [named[v] for v in re.findall(r'\.text = (\w+)', s)]
        for key, group, i in re.findall(r'#define (EC_WORD_\w+)\s+\(EC_GROUP_(\w+) << 9\) \| (0x[\da-f]+)', (root / 'include/constants/easy_chat.h').read_text(), re.I):
            if group.lower() in tables:
                self.words[key] = tables[group.lower()][int(i, 16)]
        assert self.words, 'no easy chat words found'

    def speech(self, body, field):
        out = []
        for w in re.search(field + r' = \{([^}]*)\}', body)[1].split(','):
            w = w.strip()
            if w and w != '0xFFFF':
                named = re.fullmatch(r'EC_(?:MOVE2?|POKEMON\w*)\((\w+)\)', w)
                out.append(named[1].replace('_', ' ') if named else self.words[w])
        return re.sub(r' ([!?.,…]+)', r'\1', ' '.join(out))

    def floors(self, mode):
        """The floors of a challenge, 1 to 8: (type, prize, trainers)."""
        table = re.search(r'\[CHALLENGE_TYPE_%s\] = \{([^}]*)\}' % mode.upper(), self.src)[1]
        return [self.floor(name) for name in re.findall(r'&(\w+)', table)]

    def floor(self, name):
        body = self.src.split(f'{name} = {{', 1)[1].split('.checksum', 1)[0]
        people = []
        for part in body.split('.name = _("')[1:]:
            mons = [{'species': E.species_id('SPECIES_' + sp), 'level': 50, 'item': E.item_id('ITEM_' + item),
                     **{f'move{i}': E.move_name('MOVE_' + m) for i, m in enumerate(re.findall(r'MOVE_(\w+)', moves), 1) if m != 'NONE'}}
                    for sp, item, moves in re.findall(r'\.species = SPECIES_(\w+),\s*\.heldItem = ITEM_(\w+),\s*\.moves = \{([^}]*)\}', part)]
            people.append({'name': part.split('"', 1)[0], 'class': re.search(r'FACILITY_CLASS_(\w+)', part)[1], 'mons': mons,
                           **{f: self.speech(part, 'speech' + f) for f in ('Before', 'Win', 'Lose', 'After')}})
        return (re.search(r'CHALLENGE_TYPE_(\w+)', body)[1], 'ITEM_' + re.search(r'TTPRIZE_(\w+)', body)[1], [p for p in people if p['mons']])


_tower = {}


def tower(k):
    if 'data' not in _tower:
        _tower['data'] = Tower(k.root)
    return _tower['data']


def _fight(t, kind, floor, people, who):
    """One battle against `people` (one, or two in a double)."""
    picks = MONS[kind][floor - 1]
    mons = people[0]['mons']
    if kind == 'SINGLE':
        team = [mons[i] for i in picks]
    elif kind == 'DOUBLE':
        team = [p['mons'][i] for p, i in zip(people, picks)]
    else:
        team = [mons[picks[who]]]
    return c('start_battle', type='trainer', name=' & '.join(dict.fromkeys(p['name'] for p in people)), can_lose=True, party_level=True, double=kind == 'DOUBLE',
             post_defeat_text='\n\n'.join(p['Lose'] for p in people if p['Lose']), won_fight_text=people[0]['Win'],
             team=[{'propertytype': 'trainer-pokemon', 'type': 'class', 'value': m} for m in team],
             **{'battle-texture': E.battle_texture(t.pics[people[0]['class']])})


LOST = [c('heal_party', style='instant'), c('warp_player', map='KantoTrainerTowerLobby', anchor='TrainerTowerLobbyW0')]


def _floor(n):
    def objects(k, fm):
        t, (px, py), out = tower(k), fm.pad, []
        k.asked.update(o['script'] for o in fm.json['object_events'])
        spawn, fights = [], []
        for mode in MODES:
            kind, _, people = t.floors(mode)[n - 1]
            names = [f'Tower{n}Trainer{i + 1}' for i in range(len(STANDS[kind]))]
            sprites = [g for p in people for g in t.gfx[p['class']]][:len(names)]
            if len(people) == 1 and kind == 'DOUBLE':       # a pair counts as one entry
                people = people * 2
            here = [c('spawn_npc', name=name, texture=E.GFX_TEXTURE.get(g, E.DEFAULT_TEXTURE), x=px + x, y=py + y, facing=way, script=[
                c('text', text=p['After'] or p['Lose'])]) for name, g, (x, y, way), p in zip(names, sprites, STANDS[kind], people)]
            spawn.append(iff(f'tower_{mode}', here))
            pairs = [(names, people[:2])] if kind == 'DOUBLE' else [([a], [p]) for a, p in zip(names, people)]
            steps = [flag(f'tower_floor_{n}')]
            for i, (whos, ps) in reversed(list(enumerate(pairs))):
                steps = [bang(whos[0]), c('walk_to_char', character1=whos[0], character2='player'), face('player', whos[0]),
                         *[c('text', text=p['Before']) for p in ps if p['Before']], _fight(t, kind, n, ps, i),
                         ifv('battle_result', 'won', [c('text', text=p['After']) for p in ps if p['After']] + steps, [
                             *LOST, c('text', text=k.t('TrainerTower_Lobby_Text_TooBadComeBackTryAgain'))])]
            fights.append(iff(f'tower_{mode}', steps))
        return [
            on_load(f'Tower{n}People', spawn),
            enter(f'Tower{n}Challenge', px + 9, py + 12, [iff(f'tower_floor_{n}', [], fights)], w=2, h=2)]
    return objects


def _lobby(k, fm):
    s, (px, py) = k.say('TrainerTower_Lobby_Text_'), fm.pad
    clerk, _ = k.event(fm, 'MartClerk'), k.event(fm, 'Receptionist')

    def start(mode):
        go = [*[flag(f'tower_floor_{n}', False) for n in range(1, FLOORS + 1)], *[flag(f'tower_{m}', m == mode) for m in MODES],
              flag('tower_challenge'), flag('tower_timed', False),
              c('heal_party', style='instant'), s('StartClockGetSetGo'), c('count_start', key='tower_clock', of='seconds')]
        if mode in ('double', 'mixed'):
            return [c('if_party_count', count=2, comparison='gte', then=go, **{'else': [s('NeedTwoMonsForDouble'), walk('player', 'down')]})]
        return go
    no = [s('PleaseVisitUsAgain'), walk('player', 'down')]
    ask = [look('player', 'right'), s('WelcomeToTrainerTower'), s('TrainersUpEighthFloor'),
           k.ask('TrainerTower_Lobby_Text_LikeToChallengeTrainers', [
               c('choose', text='Which challenge?', choices='SINGLE,DOUBLE,KNOCKOUT,MIXED', key='tower_choice'),
               *[ifv('tower_choice', m.upper(), start(m)) for m in MODES], ifv('tower_choice', 'none', no)], no)]
    return [
        on_load('TowerLobbyForgets', [flag('tower_challenge', False), *[flag(f'tower_{m}', False) for m in MODES],
                                      *[ifg(f'tower_record_{m}', '0', [gvar(f'tower_record_{m}', NO_RECORD)], comparison='lte') for m in MODES]], background=True),
        sign('TowerTimeBoard', px + 8, py + 10, [c('text', text='TIME BOARD\n\n' + '\n\n'.join(
            '\n'.join(f'{m.upper()}  {{time:tower_record_{m}}}' for m in pair) for pair in (MODES[:2], MODES[2:])))]),
        enter('TowerLobbyDesk', px + 9, py + 7, [iff('tower_challenge', [], ask)]),
        k.npc('TowerReceptionist', fm, 'Receptionist', [s('GiveItYourBest')], **{'facing-direction': 'left'}),
        k.npc('TowerClerk', fm, 'MartClerk', [c('open_shop', items=','.join(frlg_marts.with_earlier(k.stock(fm).split(','))))])]


def _roof(k, fm):
    s, t = k.say('TrainerTower_Roof_Text_'), tower(k)
    prizes = [iff(f'tower_{m}', [iff(f'tower_prize_{m}', [], [
        s('ThisIsForYou'), give(E.item_id(t.floors(m)[0][1])), flag(f'tower_prize_{m}')])]) for m in MODES]
    times = [iff(f'tower_{m}', [ifg('tower_time', of(f'tower_record_{m}'), [
        s('DoneItInRecordTime'), gvar(f'tower_record_{m}', of('tower_time'))], [s('TookSweetTimeGettingHere')], 'lt')]) for m in MODES]
    return [k.npc('TowerOwner', fm, 'TrainerTower_EventScript_Owner', [iff('tower_floor_8', [iff('tower_timed', [], [
        c('count_read', key='tower_clock', of='seconds', to='tower_time', max=float(NO_RECORD)), flag('tower_timed'),
        s('ImOwnerBattledPerfectly'), *prizes, *times])]), s('IdLikeToSeeBetterTime')])]


def _hall_of_fame(k, fm):
    """OAK's words, the ceremony and the credits; then home (FRLG goes back to the title and starts there)."""
    o, oak = k.event(fm, gfx='PROF_OAK'), 'HallOfFameOak'
    return [
        (oak, 'npc', o['x'], o['y'], 1, 1, {'overworld-texture': E.GFX_TEXTURE['PROF_OAK'], 'facing-direction': 'down'}),
        on_load('HallOfFameCeremony', [
            *HALL_OF_FAME, look('player', 'up'), walk('player', 'up*7'), look(oak, 'left'), look('player', 'right'), wait(300),
            k.say('PokemonLeague_HallOfFame_Text_')('OakCongratulations'), look(oak, 'up'), look('player', 'up'), wait(330),
            c('hall_of_fame_machine'), wait(670), c('record_hall_of_fame'), c('fade_out', duration=800), c('hall_of_fame'),
            c('warp_player', map='KantoHeroHouseF1', x=8, y=6, layer='ground')])]


SCENES = {
    'PokemonLeague_HallOfFame': _hall_of_fame,
    'NavelRock_Base': _lugia, 'NavelRock_Summit': _ho_oh, 'BirthIsland_Exterior': _deoxys,
    'TrainerTower_Lobby': _lobby, 'TrainerTower_Roof': _roof, **{f'TrainerTower_{n}F': _floor(n) for n in range(1, FLOORS + 1)},
}
