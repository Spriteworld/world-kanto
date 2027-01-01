#!/usr/bin/env python3
"""
The people of FireRed who give, sell or bring back something once (data/maps/*/scripts.inc): the MAGIKARP salesman, the
tea, the fishing rods, the thirsty girl and her TMs, the fossil doctor, Bill and his S.S. TICKET, MR. FUJI's POKé FLUTE,
the Dojo's HITMONLEE or HITMONCHAN, EEVEE, LAPRAS, the MASTER BALL and the TMs people hand over.

`scripts` has the ones who only need a script; `objects` the ones who come, go or stand beside someone else, with the
vending machines and Bill's PC. build_kanto_frlg.py uses both. Run it by itself to put them in the masters as they are,
without rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_gifts.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

from frlg_gamecorner import _c, _flag  # noqa: E402

CENTER = 'Route4_PokemonCenter_1F'
CONDO = 'CeladonCity_Condominiums_1F'
ROOF_ROOM = 'CeladonCity_Condominiums_RoofRoom'
ROOF = 'CeladonCity_DepartmentStore_Roof'
LAB = 'CinnabarIsland_PokemonLab_Entrance'
EXPERIMENT = 'CinnabarIsland_PokemonLab_ExperimentRoom'
COTTAGE = 'Route25_SeaCottage'
TOWER = 'PokemonTower_7F'
FUJI_HOUSE = 'LavenderTown_VolunteerPokemonHouse'
DOJO = 'SaffronCity_Dojo'
SILPH_7F = 'SilphCo_7F'
CERULEAN = 'CeruleanCity'
THIEF = 'CeruleanCityGrunt'
ROBBED = 'CeruleanCity_House2'
KEEP_TM28 = 'Oh! You got my TM28 back from that\nROCKET?\n\nThat\'s kind of you, but you keep it!\nYou\'ve earned it.'
MASTER = 'SaffronCityDojoKoichi'

# The maps whose people only need a script (frlg_aides.place).
MAPS = [CENTER, CONDO, 'VermilionCity_House1', 'FuchsiaCity_House2', 'Route12_FishingHouse', 'SaffronCity_MrPsychicsHouse',
        'Route12_NorthEntrance_2F', 'SilphCo_11F', ROOF, EXPERIMENT, ROBBED]
# The maps `objects` has something for.
OBJECT_MAPS = [ROOF, ROOF_ROOM, LAB, COTTAGE, TOWER, FUJI_HOUSE, DOJO, SILPH_7F]
# FRLG scripts whose people `objects` makes.
PLACED = {f'{COTTAGE}_EventScript_Bill', f'{TOWER}_EventScript_MrFuji', f'{FUJI_HOUSE}_EventScript_MrFuji',
          f'{FUJI_HOUSE}_EventScript_Youngster', f'{DOJO}_EventScript_HitmonleeBall',
          f'{DOJO}_EventScript_HitmonchanBall', f'{ROOF_ROOM}_EventScript_EeveeBall', f'{SILPH_7F}_EventScript_LaprasGuy'}

# drink: (what the girl says to it, the TM she gives, what she says of it), and the machine's price
DRINKS = {
    'fresh_water': ('FRESH WATER', 'YayFreshWaterHaveThis', 16, 200),
    'soda_pop': ('SODA POP', 'YaySodaPopHaveThis', 20, 300),
    'lemonade': ('LEMONADE', 'YayLemonadeHaveThis', 33, 350),
}
FOSSILS = {
    'helix_fossil': ('HELIX FOSSIL', 'OMANYTE'),
    'dome_fossil': ('DOME FOSSIL', 'KABUTO'),
    'old_amber': ('OLD AMBER', 'AERODACTYL'),
}


# ─── Building blocks ─────────────────────────────────────────────────────────────────────────────────────────────


def _if(key, then, other=(), value='true'):
    return _c('if_flag', key=key, value=value, then=then, **{'else': list(other)})


def _set(key, value=True):
    return _c('set_flag', key=key, value=value)


def _var(key, value, then, other=()):
    return _c('if_var', key=key, value=value, then=then, **{'else': list(other)})


def _by_gender(boy, girl):
    return _c('if_flag', key='player_gender', value='female', then=[girl], **{'else': [boy]})


def _tm(n):
    import frlg_events as E
    return E.item_id(f'ITEM_TM{n:02}')


def _say(texts, m):
    """`say('Name')` is FRLG's `<map>_Text_Name` in a text box; `say('Name', A='B')` puts B for {A}."""
    def say(name, cmd='text', fill=None, **more):
        t = texts[name if '_Text_' in name or name.startswith('Text_') else f'{m}_Text_{name}'].replace('{FONT_NORMAL}', '')
        for k, v in (fill or {}).items():
            t = t.replace('{' + k + '}', v)
        return _c(cmd, text=t, **more)
    return say


def _any_held(items, then, other):
    """Branch on whether the bag holds any of `items`."""
    return [_c('set_var', key='holds_any', value='false'),
            *[_c('if_has_item', item=i, then=[_c('set_var', key='holds_any', value='true')], **{'else': []}) for i in items],
            _var('holds_any', 'true', then, other)]


def _present(say, flag, item, first, received, after, done=None):
    """Someone who gives `item` once: `first`, the item, `received`, `after`; from then on `done` (or `after`)."""
    return [_if(flag, [say(done or after)], [
        *([first] if isinstance(first, dict) else [say(first)]), _c('give_item', item=item), say(received), _set(flag), say(after)])]


# ─── The people with only a script ───────────────────────────────────────────────────────────────────────────────


def _magikarp(texts):
    say = _say(texts, CENTER)
    buy = [_if('pokemon_room', [
        _c('if_money', amount=500, then=[
            _c('take_money', amount=500), _set('bought_magikarp'), say('PaidOutrageouslyForMagikarp'),
            _c('hide_money'), _c('give_pokemon', species='magikarp', level=5, **{'from': 'SALESMAN'}),
        ], **{'else': [say('YoullNeedMoreMoney')]}),
    ], [say('NoRoomForMorePokemon')])]
    no = [say('OnlyDoingThisAsFavorToYou')]
    return [_if('bought_magikarp', [say('IDontGiveRefunds')], [
        _c('show_money'),
        _by_gender(say('LaddieBuyMagikarpForJust500', 'yes_no', yes=buy, no=no),
                   say('SweetieBuyMagikarpForJust500', 'yes_no', yes=buy, no=no)),
        _c('hide_money')])]


def _rod(texts, m, rod, ask, no, take, received, after, done):
    say = _say(texts, m)
    return [_if(f'got_{rod}', [say(done)], [
        say(ask, 'yes_no', no=[say(no)],
            yes=[say(take), _c('give_item', item=rod), say(received), _set(f'got_{rod}'), say(after)])])]


def _thirsty_girl(texts):
    say = _say(texts, ROOF)

    def drink(item):
        label, yay, n, _ = DRINKS[item]
        flag = f'got_tm{n}_from_thirsty_girl'
        return _var('drink', item, [_if(flag, [say('ImNotThirstyAfterAll')], [
            say(yay), _c('remove_item', item=item), _c('give_item', item=_tm(n)),
            say('Text_ReceivedItemFromLittleGirl', fill={'STR_VAR_2': f'TM{n}'}), _set(flag), say(f'ExplainTM{n}')])])
    return _any_held(DRINKS, [say('ImThirstyGiveHerDrink', 'yes_no', no=[], yes=[
        say('GiveWhichDrink', 'choose_item', items=','.join(DRINKS), key='drink'), *map(drink, DRINKS)])],
        [say('ImThirstyIWantDrink')])


def _fossil_doctor(texts):
    say = _say(texts, EXPERIMENT)

    def fill(item):
        return {'STR_VAR_1': FOSSILS[item][1], 'STR_VAR_2': FOSSILS[item][0]}

    def alive(item):
        return _if(f'{item}_in_lab', [
            say('FossilMonBackToLife', fill=fill(item)),
            _if('pokemon_room', [
                _set(f'{item}_in_lab', False), _set('fossil_in_lab', False), _set('fossil_ready', False),
                say('ReceivedMonFromDoctor', fill=fill(item)),
                _c('give_pokemon', species=FOSSILS[item][1].lower(), level=5, **{'from': 'DOCTOR'}),
                *([_set('revived_mt_moon_fossil')] if item != 'old_amber' else []),  # the quest `fossil`
            ], [say(f'{CENTER}_Text_NoRoomForMorePokemon')])])

    def hand_over(item):
        return _var('fossil', item, [
            say('ThatFossilIsOfMonMakeItLiveAgain', 'yes_no', fill=fill(item), no=[say('YouComeAgain')], yes=[
                say('HandedFossilToWeirdDoctor', fill=fill(item)), _c('remove_item', item=item),
                _set(f'{item}_in_lab'), _set('fossil_in_lab'), say('TakesTimeGoForWalk')])])

    # `reviving` keeps the doctor from asking for another fossil in the talk that ends with the Pokémon.
    ask = _any_held(FOSSILS, [
        say('HaveYouAFossilForMe', 'choose_item', items=','.join(FOSSILS), key='fossil'),
        *map(hand_over, FOSSILS), _var('fossil', 'none', [say('YouComeAgain')])],
        [say('HaveYouAFossilForMe'), say('NoIsTooBad')])
    return [_c('set_var', key='reviving', value='false'),
            _if('fossil_ready', [_c('set_var', key='reviving', value='true'), *map(alive, FOSSILS)]),
            _var('reviving', 'false', [_if('fossil_in_lab', [say('TakesTimeGoForWalk')], ask)])]


def _sleeping_mon(texts):
    """The S.S. ANNE's gentleman, who shows a SNORLAX's picture with his last page. (His room is a variant: the master has him.)"""
    told, like_this = texts['SSAnne_2F_Room1_Text_SleepingMonLookedLikeThis'].rsplit('\n\n', 1)
    return [_c('text', text=told), _c('text', text=like_this, picture=143)]


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    robbed = _say(texts, ROBBED)
    condo, psychic, gate, silph = (_say(texts, m) for m in (CONDO, 'SaffronCity_MrPsychicsHouse', 'Route12_NorthEntrance_2F',
                                                            'SilphCo_11F'))
    pewter = _say(texts, 'PewterCity_Gym')
    return {
        'PewterCity_Gym_EventScript_GymGuy': [_if('trainer_defeated_PewterGymBrock', [pewter('YoureChampMaterial')], [
            pewter('LetMeTakeYouToTheTop', 'yes_no', yes=[pewter('LetsGetHappening')], no=[pewter('ItsFreeLetsGetHappening')]),
            pewter('TryDifferentPartyOrders')])],
        f'{CENTER}_EventScript_MagikarpSalesman': _magikarp(texts),
        'SSAnne_2F_Room1_EventScript_Gentleman': _sleeping_mon(texts),
        f'{CONDO}_EventScript_TeaWoman': [_if('got_tea', [
            _if('defeated_rival_champion', [condo('DaisyComesToBuyTea')], [condo('MyDearMonsKeepMeCompany')])], [
            condo('TryThisDrinkInstead'), _c('give_item', item='tea'), _set('got_tea'), condo('NothingBeatsThirstLikeTea')])],
        'VermilionCity_House1_EventScript_FishingGuru': _rod(
            texts, 'VermilionCity_House1', 'old_rod', 'ImFishingGuruDoYouLikeToFish', 'OhThatsSoDisappointing',
            'TakeThisAndFish', 'ReceivedOldRodFromFishingGuru', 'FishingIsAWayOfLife', 'HowAreTheFishBiting'),
        'FuchsiaCity_House2_EventScript_FishingGurusBrother': _rod(
            texts, 'FuchsiaCity_House2', 'good_rod', 'DoYouLikeToFish', 'OhThatsDisappointing', 'LikeYourStyleTakeThis',
            'ReceivedGoodRod', 'GoodRodCanCatchBetterMons', 'HowAreTheFishBiting'),
        'Route12_FishingHouse_EventScript_FishingGuruBrother': _rod(
            texts, 'Route12_FishingHouse', 'super_rod', 'DoYouLikeToFish', 'OhThatsDisappointing', 'TakeThisAndFish',
            'ReceivedSuperRod', 'IfYouCatchBigMagikarpShowMe', 'TryFishingBringMeMagikarp'),
        f'{ROOF}_EventScript_ThirstyGirl': _thirsty_girl(texts),
        f'{EXPERIMENT}_EventScript_FossilScientist': _fossil_doctor(texts),
        # FireRed's owner says nothing of the TM the player brings back; ours lets them keep it, once.
        f'{ROBBED}_EventScript_Hiker': [_if('got_tm28_from_rocket', [
            _if('told_to_keep_tm28', [], [_c('text', text=KEEP_TM28), _set('told_to_keep_tm28')]),
            robbed('TeachDiglettDigWithoutTM')], [
            robbed('RocketsStoleTMForDig'), _c('quest_start', quest='stolen_tm')])],
        'SaffronCity_MrPsychicsHouse_EventScript_MrPsychic': _present(
            psychic, 'got_tm29_from_mr_psychic', _tm(29), 'YouWantedThis', 'ReceivedTM29FromMrPsychic', 'ExplainTM29'),
        'Route12_NorthEntrance_2F_EventScript_Lass': _present(
            gate, 'got_tm27', _tm(27), _by_gender(gate('TakeTMDontNeedAnymoreMale'), gate('TakeTMDontNeedAnymoreFemale')),
            'ReceivedTM27FromLittleGirl', 'ExplainTM27'),
        'SilphCo_11F_EventScript_President': _present(
            silph, 'got_master_ball_from_silph', 'master_ball',
            _by_gender(silph('ThanksForSavingMeDearBoy'), silph('ThanksForSavingMeDearGirl')),
            'ObtainedMasterBallFromPresident', 'ThatsOurSecretPrototype'),
    }


# ─── The people who come and go, and what stands beside them ─────────────────────────────────────────────────────


def _ball(name, x, y, flag, script):
    """A POKé BALL on a table, there until `flag` is set."""
    return (name, 'npc', x, y, 1, 1, {'overworld-texture': 'pokeball', 'facing-direction': 'down', 'only_if': _flag(flag, 'false'),
                                      'script': script, 'script-repeatable': True})


def _on_enter(name, script):
    return (name, 'trigger', 0, 0, 1, 1, {'trigger': 'map_enter', 'script': script, 'script-repeatable': True})


def _roof(texts):
    say = _say(texts, ROOF)

    def sold(item):
        label, _, _, price = DRINKS[item]
        return _var('can', item, [_c('if_money', amount=price, then=[
            _c('take_money', amount=price), say('DrinkCanPoppedOut', fill={'STR_VAR_1': label}), _c('give_item', item=item),
        ], **{'else': [say('NotEnoughMoney')]})])
    script = [_c('show_money'),
              say('VendingMachineWhatDoesItHave', 'choose_item', items=','.join(DRINKS),
                  prices=','.join(str(d[3]) for d in DRINKS.values()), key='can'),
              *map(sold, DRINKS), _var('can', 'none', [say('NotThirsty')]), _c('hide_money')]
    return [(f'CeladonCityDepartmentStoreRoofVendingMachine{i}', 'trigger', x, 3, 1, 1, {'script': script, 'script-repeatable': True})
            for i, x in enumerate((10, 11, 12), 1)]


def _roof_room(texts):
    say = _say(texts, ROOF_ROOM)
    ball = 'CeladonMansionRoofRoomEeveeBall'
    return [_ball(ball, 7, 3, 'got_eevee', [_if('pokemon_room', [
        _set('got_eevee'), _c('remove_npc', name=ball), _c('play_sound', key='item_get'), say('ObtainedAnEevee'),
        _c('give_pokemon', species='eevee', level=25, **{'from': 'CELADON'}),
    ], [say(f'{CENTER}_Text_NoRoomForMorePokemon')])])]


def _lab(_texts):
    # FRLG's lab entrance: coming through it once is the walk the doctor needs.
    return [_on_enter('CinnabarIslandPokemonLabEntranceFossil', [_if('fossil_in_lab', [_set('fossil_ready')])])]


def _cottage(texts):
    say = _say(texts, COTTAGE)
    clefairy, bill = 'Route25SeaCottageClefairy', 'Route25SeaCottageBill'

    def walk(*path):
        return [_c('move_npc', character=clefairy, path=list(path), noclip=True)]
    goes_in = [say('RunCellSeparationOnPC'),
               _c('if_facing', direction='down', then=walk('right', 'up', 'up', 'left', 'up'), **{'else': walk('up', 'up', 'up')}),
               _c('remove_npc', name=clefairy), _c('play_sound', key='door_slide'),
               _c('set_var', key='bill_in_teleporter', value='true')]
    talk = [_if('got_ss_ticket', [_var('back_after_ticket', 'true', [say('CheckOutRareMonsOnPC')], [say('SSAnnePartyYouGoInstead')])], [
        _by_gender(say('ThanksBudTakeThis'), say('ThanksLadyTakeThis')), _c('give_item', item='ss_ticket'),
        say('ReceivedSSTicketFromBill'), _set('got_ss_ticket'), say('SSAnnePartyYouGoInstead')])]
    separates = [
        say('InitiatedTeleportersCellSeparator'),
        _c('set_var', key='bill_in_teleporter', value='false'), _set('helped_bill'),
        _c('camera_pan', x=6, y=4), _c('wait', duration=500),
        *[c for _ in range(4) for c in (_c('play_sound', key='ball_click'), _c('wait', duration=400))],
        _c('play_sound', key='warp_in'), _c('wait', duration=900), _c('play_sound', key='door_slide'),
        _c('spawn_npc', name=bill, texture='bill', x=3, y=3, facing='down', script=talk),
        _c('wait', duration=400), _c('play_sound', key='level_up'),
        _c('move_npc', character=bill, path=['down', 'right', 'right', 'right', 'right', 'down'], noclip=True),
        _c('camera_follow_player')]
    return [
        (clefairy, 'pkmn', 10, 6, 1, 1, {
            'texture': '35', 'movement-behavior': 'spinner', 'spin-rate': 2000, 'only_if': _flag('helped_bill', 'false'),
            'script': [_by_gender(say('ImBillHelpMeOutPal', 'yes_no', yes=[], no=[say('NoPleaseChief')]),
                                  say('ImBillHelpMeOutLady', 'yes_no', yes=[], no=[say('NoPleaseBeautiful')])),
                       _c('quest_start', quest='help_bill'), *goes_in]}),
        (bill, 'npc', 7, 5, 1, 1, {'overworld-texture': 'bill', 'facing-direction': 'down', 'only_if': _flag('helped_bill', 'true'),
                                   'script': talk, 'script-repeatable': True}),
        (f'{bill}sPC', 'trigger', 4, 5, 1, 1, {'script-repeatable': True, 'script': [
            _var('bill_in_teleporter', 'true', separates, [
                _if('helped_bill', [say('BillsFavoriteMonList')], [say('TeleporterIsDisplayed')])])]}),
        _on_enter(f'{bill}Enter', [_c('set_var', key='bill_in_teleporter', value='false'),
                                   _if('got_ss_ticket', [_c('set_var', key='back_after_ticket', value='true')])]),
    ]


def _tower(texts):
    return [('PokemonTowerF7MrFuji', 'npc', 11, 4, 1, 1, {
        'overworld-texture': 'mr_fuji', 'facing-direction': 'down', 'only_if': _flag('rescued_mr_fuji', 'false'),
        'script-repeatable': True, 'script': [
            _say(texts, TOWER)('MrFujiThankYouFollowMe'), _set('rescued_mr_fuji'),
            _c('warp_player', map='KantoLavenderTownVolunteerPokemonHouse', x=4, y=7)]})]


def _fuji_house(texts):
    say = _say(texts, FUJI_HOUSE)
    return [
        ('LavenderTownVolunteerPokemonHouseMrFuji', 'npc', 3, 3, 1, 1, {
            'overworld-texture': 'mr_fuji', 'facing-direction': 'down', 'only_if': _flag('rescued_mr_fuji', 'true'),
            'script-repeatable': True, 'script': _present(
                say, 'got_poke_flute', 'poke_flute', 'IdLikeYouToHaveThis', 'ReceivedPokeFluteFromMrFuji', 'ExplainPokeFlute',
                'HasPokeFluteHelpedYou')}),
        ('LavenderTownVolunteerPokemonHouseYoungster', 'npc', 3, 5, 1, 1, {
            'overworld-texture': 'youngster', 'movement-behavior': 'spinner', 'spin-rate': 2000, 'script-repeatable': True,
            'script': [_if('rescued_mr_fuji', [say('MrFujiWasPrayingForCubonesMother')], [say('WhereDidMrFujiGo')])]}),
    ]


def _dojo(texts):
    say = _say(texts, DOJO)

    def ball(species, x):
        name = f'SaffronCityDojo{species.capitalize()}Ball'
        flag = f'got_{species}_from_dojo'
        return _ball(name, x, 3, flag, [
            _if(f'trainer_defeated_{MASTER}', [_if('got_hitmon_from_dojo', [say('BetterNotGetGreedy')], [
                say(f'YouWant{species.capitalize()}', 'yes_no', no=[], yes=[_if('pokemon_room', [
                    _set('got_hitmon_from_dojo'), _set(flag), _c('remove_npc', name=name), _c('play_sound', key='item_get'),
                    say('ReceivedMonFromKarateMaster', fill={'STR_VAR_1': species.upper()}),
                    _c('give_pokemon', species=species, level=25, **{'from': 'KOICHI'}),
                ], [say(f'{CENTER}_Text_NoRoomForMorePokemon')])])])], [say('BetterNotGetGreedy')])])
    return [ball('hitmonlee', 5), ball('hitmonchan', 7)]


def _silph_7f(texts):
    say = _say(texts, SILPH_7F)
    return [('SilphCoF7LaprasGuy', 'npc', 0, 7, 1, 1, {
        'overworld-texture': 'worker_m', 'facing-direction': 'right', 'script-repeatable': True, 'script': [
            _if('got_lapras_from_silph', [say('RocketBossWentToBoardroom')], [
                say('HaveMonForSavingUs'),
                _if('pokemon_room', [
                    _set('got_lapras_from_silph'), _c('play_sound', key='item_get'), say('ObtainedLaprasFromEmployee'),
                    _c('give_pokemon', species='lapras', level=25, **{'from': 'SILPH'}), say('ExplainLapras'),
                ], [say(f'{CENTER}_Text_NoRoomForMorePokemon')])])]})]


def objects(n, fm, texts):
    """[(name, type, x, y, w, h, props)] for FRLG map `n`, in `fm`'s tiles, as frlg_puzzles.objects has them."""
    make = {ROOF: _roof, ROOF_ROOM: _roof_room, LAB: _lab, COTTAGE: _cottage, TOWER: _tower, FUJI_HOUSE: _fuji_house,
            DOJO: _dojo, SILPH_7F: _silph_7f}.get(n)
    if not make:
        return []
    px, py = fm.pad
    return [(name, otype, px + x, py + y, *rest) for name, otype, x, y, *rest in make(texts)]


def trainers(texts):
    """{our trainer: what they have besides their battle}: the Cerulean thief gives TM28 back and runs, KOICHI his prize."""
    say, dojo = _say(texts, CERULEAN), _say(texts, DOJO)
    returns = [
        say('OkayIllReturnStolenTM'), _c('give_item', item=_tm(28)), say('RecoveredTM28FromGrunt'), _set('got_tm28_from_rocket'),
        say('BetterGetMovingBye'), _c('fade_out'), _c('remove_npc', name=f'trainer_{THIEF}'), _c('fade_in')]
    return {
        THIEF: {'text-intro': texts[f'{CERULEAN}_Text_GruntIntro'],
                'only_if': _flag('got_tm28_from_rocket', 'false'), 'post-defeat-script': returns,
                'post-defeat-talk-script': returns},
        MASTER: {'post-defeat-talk-script': [
            _if('got_hitmon_from_dojo', [dojo('StayAndTrainWithUs')], [dojo('ChoosePrizedFightingMon')])]},
    }


def main():
    import build_kanto_frlg as B
    import frlg_aides as A
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    for n in MAPS:
        known = {e['script'] for e in d.load_map(n).json['object_events']}
        assert known & set(scripts(texts)), f'{n}: nobody here has one of our scripts'
    A.place(scripts, MAPS)
    masters = [P.MasterText(p) for p in (B.OUTDOOR_MASTER, B.DUNGEON_MASTER, B.INSIDE_MASTER)]
    for n in OBJECT_MAPS:
        fm, loc = d.load_map(n), P.loc_name(n)
        m = next(m for m in masters if m.location(loc))
        ox, oy = P.offset(m, loc, fm)
        for name, otype, x, y, w, h, props in objects(n, fm, texts):
            m.put(name, otype, ox + x, oy + y, w, h, props)
    for name, props in trainers(texts).items():
        next(m for m in masters if m._span(name)).add_props(name, props)
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
