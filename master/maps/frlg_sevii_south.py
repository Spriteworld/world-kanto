"""
The story of Four to Seven Island: Lorelei and the Rockets of Icefall Cave, the Dotted Hole and its thief, the Rocket
Warehouse and the SAPPHIRE, with the islands' other scripted people. See frlg_sevii_story.py for the flags they share;
these are its own:

    icefall_rockets_gone    Lorelei and the player drove them out: the Ruin Valley scientist leaves the door, she is home
    dotted_hole_open        CUT opened Ruin Valley's door
    sapphire_stolen         the thief told one password of the warehouse; rocket_warehouse_open: both were entered
    rocket_warehouse_beaten its admins are gone
    selphy_waits            she asked for a Pokémon; togepi_no_room: the egg man waits for room in the party
    tanoby_unlocked         the seven boulders of the Tanoby Key are in place
"""
from frlg_script import (at_landing, bang, bgm, braille, c, count, enter, face, flag, give, gone, gvar, has, iff, ifg, ifv, journals,
                         look, of, on_load, par, sign, sound, spot, take, wait, walk, when)

OUTSIDE = 'KantoWorld'


def _tutor(k, move, stem, key):
    """A move tutor who teaches one move once, like Mt. Ember's EXPLOSION."""
    def t(kind):
        return c('text', text=k.t(f'Text_{stem}{kind}'))
    return [iff(key, [t('Taught')], [
        k.ask(f'Text_{stem}Teach', no=[t('Declined')], yes=[
            k.ask('Text_MoveCanOnlyBeLearnedOnce', no=[t('Declined')], yes=[
                c('pokemon_service', service='move_tutor', move=move, flag=key, text=k.t(f'Text_{stem}WhichMon')),
                iff(key, [t('Taught')], [t('Declined')])])])])]


def _rival(k, name, x, y, line, warp, key, home):
    """Gary hurries past: on Four Island and in Six Island's Pokémon Center."""
    return [
        c('spawn_npc', name=name, texture='gary', **home, facing='down', script=[]), bgm('encounter_rival'), bang(name), wait(600),
        c('walk_to_char', character1=name, character2='player'), face('player', name), c('text', text=k.t(line)),
        walk(name, *warp), sound('door'), *gone(name), bgm(), flag(key)]


def _four_island(k, fm):
    s, (px, py) = k.say('FourIsland_Text_'), fm.pad
    scene = _rival(k, 'FourIslandRival', 8, 25, 'FourIsland_Text_RivalAlreadyGotEggBeSmellingYa', ('left*3', 'down'),
                   'sevii_rival_four', {'anchor': 'FourIslandRivalSpot'})
    yard = ((84, 12, 9, 'down', True), (29, 13, 7, 'right', False), (32, 14, 7, 'left', False), (54, 17, 9, 'down', True))
    return [
        *[(f'FourIslandYard{i}', 'pkmn', px + x, py + y, 1, 1, {'texture': str(n), 'facing-direction': way, **({'spin-rate': 2000} if turns else {})})
          for i, (n, x, y, way, turns) in enumerate(yard, 1)],
        spot('FourIslandRivalSpot', px + 8, py + 25), on_load('FourIslandRivalMeets', [
            iff('sevii_rival_four', [], [at_landing('FourIslandW6', scene)])], when('eq', 'sevii_rainbow_pass')),
        k.npc('FourIslandDaycareMan', fm, 'DaycareMan', [c('daycare', id='four_island', keeper='man')]),
        k.npc('FourIslandLoreleiFan', fm, 'OldWoman', [
            iff('sevii_linked', [s('LoreleiMetLaprasAsChild')], [s('LoreleiHasReturned')])])]


def _lorelei_home(k, fm):
    s, (px, py) = k.say('FourIsland_LoreleisHouse_Text_'), fm.pad
    dolls = [o for o in fm.json['object_events'] if str(o['script']).endswith('_Doll')]
    k.asked.add(dolls[0]['script'])
    number = {'WIGGLYTUFF': 40, 'SEEL': 86, 'PIKACHU': 25, 'SLOWPOKE': 79, 'SLOWBRO': 80, 'PSYDUCK': 54}
    # One more for every 25 times the player has entered the HALL OF FAME.
    won = ((52, 9, 4), (113, 10, 4), (29, 0, 5), (39, 0, 3), (32, 1, 5), (22, 10, 0), (18, 9, 0), (131, 9, 6))
    galore = k.t('FourIsland_LoreleisHouse_Text_StuffedMonDollsGalore')
    return [
        k.npc('LoreleiHome', fm, 'Lorelei', [iff('rocket_warehouse_beaten', [
            iff('lorelei_returns', [s('WillDoWhatICanHereAndNow')], [s('IllReturnToLeagueInShortWhile'), flag('lorelei_returns')])],
            [s('IfAnythingWereToHappenToIsland')])], when('eq', 'icefall_rockets_gone')),
        *[(f'LoreleiPrizeDoll{i}', 'npc' if n == 131 else 'pkmn', px + x, py + y, 1, 1, {
            **({'overworld-texture': 'lapras_doll', 'script-repeatable': True, 'script': [c('text', text=galore)]} if n == 131 else
               {'texture': str(n), 'text': galore}), 'facing-direction': 'down', 'only_if': count('hall_of_fame_count', 'gte', 25 * i)})
          for i, (n, x, y) in enumerate(won, 1)],
        *[(f'LoreleiDoll{i}', 'pkmn', o['x'], o['y'], 1, 1, {'texture': str(number[g]), 'facing-direction': 'down',
                                                            'text': galore})
          for i, o in enumerate(dolls, 1) if (g := o['graphics_id'].removeprefix('OBJ_EVENT_GFX_')) in number]]


def _icefall(k, fm):
    text, (px, py) = k.say('FourIsland_IcefallCave_Back_Text_'), fm.pad
    away, girl = when('nin', 'icefall_rockets_gone'), 'IcefallLorelei'
    r1, r2, r3 = (f'IcefallRocket{i}' for i in (1, 2, 3))
    scene = [
        text('LoreleiKeepHandsOffMons'), text('ShutItLadyLeaveUsBe'), bang(girl), look(girl, 'down'), wait(300),
        text('LoreleiPlayerHelpMeKickPoachersOut'), look(girl, 'right'), wait(200),
        par([look(r3, 'right'), walk(girl, 'left', 'up')], [wait(300), c('move_player', x=px + 12, y=py + 15), look('player', 'up')]),
        bgm('encounter_rocket'), text('GruntIntro'), k.battle('TRAINER_TEAM_ROCKET_GRUNT_45', 'FourIsland_IcefallCave_Back_Text_GruntDefeat'),
        look(girl, 'up'), text('LoreleiWhereHaveYouTakenMons'), text('NotTellingYouThat'), text('LoreleiWellDeepFreezeYou'),
        c('cry', species='131'), wait(600), text('OkayRocketWareHouseFiveIsland'),
        par([walk(r1, 'left*2', 'down*8')], [walk(r2, 'right', 'down*8')], [walk(r3, 'left', 'down*8')]), *gone(r1, r2, r3), bgm(), wait(500),
        flag('icefall_rockets_gone'), face(girl, 'player'), face('player', girl), text('ThankYouThisIsAwful')]
    rocket = {'overworld-texture': 'rocket_grunt_m', 'only_if': away, 'script-repeatable': True,
              'script': [text('ShutItLadyLeaveUsBe')]}
    return [
        *[(n, 'npc', px + x, py + y, 1, 1, {**rocket, 'facing-direction': 'down'}) for n, x, y in ((r1, 11, 14), (r2, 13, 14), (r3, 10, 15))],
        k.npc(girl, fm, 'Lorelei', [text('ThankYouThisIsAwful')], away),
        enter('IcefallScene', px + 11, py + 18, [iff('icefall_rockets_gone', [], scene)], away, w=3)]


def _meadow(k, fm):
    s = k.say('FiveIsland_Meadow_Text_')
    b = next(b for b in fm.json['bg_events'] if str(b.get('script')).endswith('WarehouseDoor'))
    return [
        ('MeadowWarehouseDoor', 'rockBarrier', b['x'], b['y'], 1, 1, {'flag': 'rocket_warehouse_open'}),
        sign('MeadowWarehouseSign', b['x'], b['y'], [iff('rocket_warehouse_open', [s('WarehouseDoorAlreadyOpen')], [
            iff('sapphire_stolen', [s('EnteredPasswordDoorOpened'), sound('door_slide'), flag('rocket_warehouse_open')],
                [s('EnteredPasswordAnotherNeeded')])])])]


def _warehouse(k, fm):
    pre, (px, py) = 'FiveIsland_RocketWarehouse_Text_', fm.pad
    s, here = k.say(pre), when('nin', 'rocket_warehouse_beaten')
    g2, g3, a1, a2 = 'WarehouseGrunt2', 'WarehouseGrunt3', 'WarehouseAdmin1', 'WarehouseAdmin2'

    def seen(script):
        return int(k.event(fm, script)['trainer_sight_or_berry_tree_id'] or 0)
    music = {'encounter-music': 'rocket'}

    def lines(who):
        return [f'{pre}{who}{x}' for x in ('Intro', 'Defeat', 'PostBattle')]
    leave = [s('Admin2PostBattle'), c('fade_out', duration=500), flag('rocket_warehouse_beaten'),
             *gone(*(f'trainer_{n}' for n in (g2, g3, a1, a2))), wait(300), c('fade_in', duration=500)]
    way = [flag('warehouse_way_back'), sound('ding_dong'), face(f'trainer_{a1}', 'player'), s('MadeItSoYouCanComeBackThrough')]
    gem = [iff('recovered_sapphire', [iff('sevii_linked', [s('GiovannisKidHasRedHair')], [s('GetLostLeaveMeBe')])],
               [s('GideonPostBattle'), give('sapphire'), flag('recovered_sapphire')])]
    return [
        k.trainer(g2, fm, 'Grunt2', 'TRAINER_TEAM_ROCKET_GRUNT_47', lines('Grunt2'), here, **{**music, 'seen-radius': seen('Grunt2')}),
        k.trainer(g3, fm, 'Grunt3', 'TRAINER_TEAM_ROCKET_GRUNT_48', lines('Grunt3'), here, **{**music, 'seen-radius': seen('Grunt3')}),
        k.trainer(a1, fm, 'Admin1', 'TRAINER_TEAM_ROCKET_ADMIN', lines('Admin1'), here,
                  **{**music, 'seen-radius': seen('Admin1'), 'post-defeat-script': [s('Admin1PostBattle'), *way]}),
        k.trainer(a2, fm, 'Admin2', 'TRAINER_TEAM_ROCKET_ADMIN_2', lines('Admin2'), here,
                  **{**music, 'seen-radius': seen('Admin2'), 'post-defeat-script': leave}),
        k.trainer('WarehouseGideon', fm, 'Gideon', 'TRAINER_SCIENTIST_GIDEON', lines('Gideon'), None,
                  **{'seen-radius': seen('Gideon'), 'post-defeat-script': gem, 'post-defeat-talk-script': gem}),
        enter('WarehouseAdminTurns', px + 22, py + 11, [look(f'trainer_{a2}', 'left')], here, w=3),
        ('WarehouseWayBack', 'rockBarrier', px + 26, py + 20, 2, 1, {'flag': 'warehouse_way_back'}),
        *[sign(f'WarehouseSign{i}', b['x'], b['y'], [
            iff('rocket_warehouse_beaten', [s('PenUnlockedMonsFled')], [s('ManyMonsLockedInPen')])]
            if b['script'].endswith('Cage') else [s('ReportWithGraphsAndText')])
          for i, b in enumerate((b for b in fm.json['bg_events'] if b.get('script')), 1)]]


def _pillar(k, fm):
    s = k.say('FiveIsland_MemorialPillar_Text_')
    b = next(b for b in fm.json['bg_events'] if str(b.get('script')).endswith('Memorial'))
    offer = [s('HereLiesTectonixLemonadeOffering'), has('lemonade', [k.ask('FiveIsland_MemorialPillar_Text_LeaveAnotherLemonadeOffering', [
        take('lemonade'), s('PlacedCanOfLemonade'), s('ThankYouPleaseTakeThis'), give('tm42_facade'), s('BeGoodToYourMonsToo'), flag('tectonix_lemonade')])])]
    return [
        k.npc('MemorialMan', fm, 'MemorialMan', [iff('tectonix_lemonade', [s('ScrubScrubTectonix')], [
            s('ScrubScrub'), s('YourMonsLookHealthy'), s('ThisIsWhereIBuriedMyOnix')])]),
        sign('MemorialPillarSign', b['x'], b['y'], [iff('tectonix_lemonade', [s('HereLiesTectonix')], offer)])]


def _egg_man(k, fm):
    """The TOGEPI egg, for whoever leads with a POKéMON that couldn't be fonder of its trainer."""
    s = k.say('FiveIsland_WaterLabyrinth_Text_')
    after = c('if_party_has', filter={'species': 175}, then=[s('CuteMonRemindsMeOfDaisy', STR_VAR_2='TOGEPI', STR_VAR_1='TOGEPI')], **{'else': [
        c('if_party_has', filter={'species': 176}, then=[s('CuteMonRemindsMeOfDaisy', STR_VAR_2='TOGETIC', STR_VAR_1='TOGETIC')],
          **{'else': [s('GladIMetSomeoneLikeYou')]})]})
    egg = [s('TreatMonRightHaveThis'), c('set_var', key='egg_given', value='yes'),
           c('give_egg', species='togepi', **{'else': [
               c('set_var', key='egg_given', value='no'), flag('togepi_no_room'), s('DontHaveSpaceInYourParty')]}),
           ifv('egg_given', 'yes', [s('ReceivedEggFromMan'), flag('got_togepi_egg'), after])]
    return [k.npc('WaterLabyrinthGentleman', fm, 'EggGentleman', [iff('got_togepi_egg', [after], [iff('togepi_no_room', egg, [
        s('LetMeTakeLookAtMons'), c('if_party_has', lead=True, filter={'minFriendship': 255}, then=egg, **{'else': [s('HmmISeeIsee')]})])])])]


def _selphy_lost(k, fm):
    s, (px, py) = k.say('FiveIsland_LostCave_Room10_Text_'), fm.pad
    return [('LostCaveSelphy', 'npc', px + 5, py + 5, 1, 1, {
        'overworld-texture': 'woman_2', 'facing-direction': 'down', 'script-repeatable': True, 'only_if': when('nin', 'selphy_home'), 'script': [
            s('SelphyIntro'), k.battle('TRAINER_LADY_SELPHY', 'FiveIsland_LostCave_Room10_Text_SelphyDefeat'), s('MayIAskYouToTakeMeHome'),
            flag('selphy_home'), c('warp_player', map=OUTSIDE, anchor='ResortGorgeousFront'),
            c('spawn_npc', name='SelphyGoesIn', texture='woman_2', anchor='ResortGorgeousDoor', facing='down', script=[]), look('player', 'up'),
            c('text', text=k.t('FiveIsland_ResortGorgeous_Text_SelphyThanksYouMayGoNow')), walk('SelphyGoesIn', 'up'), sound('door'),
            *gone('SelphyGoesIn')]})]


def _resort(k, fm):
    px, py = fm.pad
    return [('ResortGorgeousFront', 'warpLocation', px + 39, py + 10, 1, 1, {'warp-dir': 'up'}), spot('ResortGorgeousDoor', px + 39, py + 9)]


def _selphy_home(k, fm):
    """LADY SELPHY wishes to see a POKéMON the player has seen (`selphy_wish`), and waits 250 steps for it."""
    pre, (px, py) = 'FiveIsland_ResortGorgeous_House_Text_', fm.pad
    s, home, she, him = k.say(pre), when('eq', 'selphy_home'), 'ResortSelphy', 'ResortButler'
    k.event(fm, 'Butler')
    others = ('big_pearl', 'pearl', 'stardust', 'star_piece', 'nugget', 'rare_candy')
    gifts = ('luxury_ball', *others)
    wished = {'STR_VAR_1': '{species_var:selphy_wish}'}
    thanks = [
        s('MonYouCaughtForMeThankYou', **wished), flag('selphy_waits', False), c('set_var', key='selphy_done', value='yes'),
        c('spawn_npc', name=him, texture='gentleman', x=px + 6, y=py + 2, facing='down', script=[s('LadySelphySmileHasBrillianceOfSun')]),
        s('ButlerYesMyLady'), look(she, 'up'), s('SelphyGiveTokenOfAppreciation'), s('ButlerIShallDoAsYouBid'),
        c('walk_to_char', character1=him, character2='player'), face('player', him), s('ButlerPleaseAcceptThisAsHerThanks'),
        # seven times in ten the ball, else any of the six
        c('random_var', key='selphy_gift', values=['luxury_ball'] * 14 + list(others)), *[ifv('selphy_gift', g, [give(g)]) for g in gifts]]
    wish = [c('random_seen_species', key='selphy_wish'), flag('selphy_waits'), c('count_start', key='selphy_steps', of='steps'),
            s('WishToSeeMonPlease', **wished)]
    asked = [c('count_read', key='selphy_steps', of='steps', to='selphy_waited'), ifg('selphy_waited', '250', [s('OhImTiredOfWaiting'), *wish], [
        c('if_party_has', species_var='selphy_wish', then=thanks, **{'else': [s('WishToSeeMonPlease', **wished)]})], 'gte')]
    return [
        on_load('SelphyAtHome', [c('set_var', key='selphy_done', value='')], background=True),
        k.npc(she, fm, 'Selphy', [ifv('selphy_done', 'yes', [s('SelphyWishYouBestOfLuck')], [
            iff('selphy_waits', asked, [s('PleaseHearMyWish'), *wish])])], home),
        *journals(k, fm, 'ResortGorgeous', 'PokemonJournal_Text_SpecialFeatureBlaine')]


def _ruin_valley(k, fm):
    pre = 'SixIsland_RuinValley_Text_'
    s = k.say(pre)
    b = next(b for b in fm.json['bg_events'] if str(b.get('script')).endswith('DottedHoleDoor'))
    look_closer = [s('SeveralDotsOnTheDoor'), braille('CUT')]
    return [
        k.npc('RuinValleyScientist', fm, 'Scientist', [iff('ruin_valley_scientist', [s('CantFigureOutHowToGetInside')], [
            s('CantFigureOutHowToGetInside'), s('IFoundThisPlace'), flag('ruin_valley_scientist')])], when('nin', 'icefall_rockets_gone')),
        ('RuinValleyDoorCut', 'trigger', b['x'], b['y'] + 1, 1, 1, {
            'trigger': 'item', 'item': 'hm01_cut', 'script-repeatable': True, 'only_if': when('nin', 'dotted_hole_open'),
            'script': [sound('cut'), flag('dotted_hole_open'), wait(300), s('DoorIsOpen')]}),
        ('RuinValleyDoor', 'rockBarrier', b['x'], b['y'], 1, 1, {'flag': 'dotted_hole_open'}),
        sign('RuinValleyDoorSign', b['x'], b['y'], [iff('dotted_hole_open', [s('DoorIsOpen')], [
            k.ask(f'{pre}CheckDoorMoreThoroughly', look_closer, [s('LeftDoorAlone')])])])]


def _dotted(way):
    def objects(k, fm):
        px, py = fm.pad
        return [sign('DottedHoleBraille' + fm.name[-3:], px + 6, py + 5, [braille(way)])]
    return objects


def _sapphire(k, fm):
    s, (px, py), thief = k.say('SixIsland_DottedHole_SapphireRoom_Text_'), fm.pad, 'SapphireThief'
    k.event(fm, 'Sapphire')
    gem = 'DottedHoleSapphire'
    scene = [
        s('FoundSapphire'), sound('key_item_get'), wait(600),
        c('spawn_npc', name=thief, texture='scientist', x=px + 5, y=py + 9, facing='up', script=[]), sound('fall'), wait(400),
        sound('hit_strong'), wait(1000), face('player', thief), bang(thief), wait(200),
        c('walk_to_char', character1=thief, character2='player'), face('player', thief), s('IWasRightInTailingYou'), *gone(gem),
        s('SellToTeamRocketTellPassword'),
        c('move_npc', character=thief, x=px + 11, y=py + 7, speed=8, noclip=True), sound('door'), wait(400), *gone(thief), flag('sapphire_stolen')]
    return [
        (gem, 'npc', px + 7, py + 7, 1, 1, {'overworld-texture': 'sapphire', 'facing-direction': 'down', 'script-repeatable': True,
                                            'only_if': when('nin', 'sapphire_stolen'), 'script': scene}),
        sign('SapphireRoomBraille', px + 7, py + 2, [braille(
            'LET THE TWO', 'GLITTERING', 'STONES', 'ONE IN RED', 'ONE IN BLUE', 'CONNECT THE', 'PAST.', 'TWO FRIENDS', 'SHARING',
            'POWER OPEN', 'A WINDOW TO', 'A NEW WORLD', 'THAT GLOWS.', 'THE NEXT', 'WORLD WAITS', 'FOR YOU.')])]


def _heracross(k, fm):
    """The lady who measures HERACROSS: a bigger one than the last (`heracross_record`, in tenths of an inch) is worth a NEST BALL."""
    pre = 'SixIsland_WaterPath_House1_Text_'
    s, b = k.say(pre), next(b for b in fm.json['bg_events'] if str(b.get('script')).endswith('SizeRecord'))
    it, best = '{tenths:heracross_size}', '{tenths:heracross_record}'
    bigger = [s('ItsXInchesDeserveReward', STR_VAR_2=it), give('nest_ball'), gvar('heracross_record', of('heracross_size')),
              flag('heracross_shown'), s('WantToSeeBiggerOne')]
    measured = [c('measure_pokemon', slot_var='heracross_slot', to='heracross_size'), ifg('heracross_size', of('heracross_record'), bigger, [
        ifg('heracross_size', of('heracross_record'), [s('ItsXInchesSameAsBefore', STR_VAR_2=it)],
            [s('ItsXInchesYInchesWasBiggest', STR_VAR_2=it, STR_VAR_3=best)])], 'gt')]
    return [
        k.npc('HeracrossLady', fm, 'Beauty', [c('if_party_has', filter={'species': 214}, then=[
            s('MayIMeasureHeracross'), c('choose_pokemon', var='heracross_slot', text='Show which POKéMON?', then=[
                c('if_party_has', slot_var='heracross_slot', filter={'species': 214}, then=measured, **{'else': [s('ThisWontDo')]})], **{'else': []})],
            **{'else': [s('LoveItNeedItHeracross')]})]),
        sign('HeracrossChart', b['x'], b['y'], [iff('heracross_shown', [s('BiggestHeracrossIsXInches', STR_VAR_3=best)], [s('BlankChartOfSomeSort')])])]


def _six_center(k, fm):
    px, py = fm.pad
    scene = _rival(k, 'SixIslandRival', 5, 5, 'SixIsland_PokemonCenter_1F_Text_RivalImpossibleToGetAllMonsAroundHere', ('down*3',),
                   'sevii_rival_six', {'x': px + 5, 'y': py + 5})
    return [on_load('SixIslandRivalMeets', [iff('sevii_rival_six', [], [*scene, flag('sevii_rival_four')])], when('eq', 'sevii_rainbow_pass'))]


def _seven_house(k, fm):
    s = k.say('SevenIsland_House_Room1_Text_')
    b = next(b for b in fm.json['bg_events'] if str(b.get('script')).endswith('Box'))
    return [k.npc('SevenIslandOldWoman', fm, 'OldWoman', [s('OnlyEnjoymentWatchingBattles')]),
            sign('SevenIslandBox', b['x'], b['y'], [s('SlightBreezeAroundBox')])]


def _dance(k, fm):
    pre = 'SevenIsland_SevaultCanyon_House_Text_'
    s, o = k.say(pre), k.event(fm, 'Chansey')
    return [
        k.npc('ChanseyDanceMan', fm, 'ChanseyDanceMan', [
            s('ChanseyDanceJoinIn'), k.ask(f'{pre}WouldYouLikeToDance', [
                s('DancedChanseyDance'), c('heal_party', style='rest'), s('YoureAllChipperNow')], [s('ComeOnDance')])]),
        ('DancingChansey', 'pkmn', o['x'], o['y'], 1, 1, {'texture': '113', 'facing-direction': 'down', 'text': k.t(f'{pre}Chansey')})]


KEYS = ((7, 2), (4, 4), (10, 4), (5, 6), (9, 6), (5, 8), (9, 8))


def _tanoby(k, fm):
    s, (px, py) = k.say('SevenIsland_SevaultCanyon_TanobyKey_Text_'), fm.pad
    return [
        *[(f'TanobyKeySwitch{i}', 'boulderSwitch', px + x, py + y, 1, 1, {'flag': f'tanoby_key_{i}'}) for i, (x, y) in enumerate(KEYS, 1)],
        enter('TanobyKeySolved', px, py, [iff('tanoby_unlocked', [], [
            sound('thunder'), wait(1500), s('MysteriousRumbleFarAway'), flag('tanoby_unlocked')])],
            when('eq', *(f'tanoby_key_{i}' for i in range(1, 8))), w=fm.w - 2 * px, h=fm.h - 2 * py)]


SCENES = {
    'FourIsland': _four_island, 'FourIsland_LoreleisHouse': _lorelei_home, 'FourIsland_IcefallCave_Back': _icefall,
    'FourIsland_PokemonDayCare': lambda k, fm: [k.npc('FourIslandDaycareWoman', fm, 'DaycareWoman', [c('daycare', id='four_island', keeper='lady')])],
    'FourIsland_House1': lambda k, fm: [k.npc('BodySlamTutor', fm, 'BodySlamTutor', _tutor(k, 'Body Slam', 'BodySlam', 'tutor_body_slam'))],
    'SevenIsland': lambda k, fm: [k.npc('SwordsDanceTutor', fm, 'SwordsDanceTutor', _tutor(k, 'Swords Dance', 'SwordsDance', 'tutor_swords_dance'))],
    'FiveIsland_Meadow': _meadow, 'FiveIsland_RocketWarehouse': _warehouse, 'FiveIsland_MemorialPillar': _pillar,
    'FiveIsland_WaterLabyrinth': _egg_man, 'FiveIsland_LostCave_Room10': _selphy_lost, 'FiveIsland_ResortGorgeous': _resort,
    'FiveIsland_ResortGorgeous_House': _selphy_home, 'SixIsland_RuinValley': _ruin_valley, 'SixIsland_DottedHole_SapphireRoom': _sapphire,
    **{f'SixIsland_DottedHole_B{i}F': _dotted(way) for i, way in enumerate(('UP', 'LEFT', 'RIGHT', 'DOWN'), 1)},
    'SixIsland_WaterPath_House1': _heracross, 'SixIsland_PokemonCenter_1F': _six_center, 'SevenIsland_House_Room1': _seven_house,
    'SevenIsland_SevaultCanyon_House': _dance, 'SevenIsland_SevaultCanyon_TanobyKey': _tanoby,
}
CHANGES = {
    'FiveIsland_Meadow': [(12, 21, 'SeviiIslands45_RocketWarehouseDoor_Unlocked', True)],
    'SixIsland_RuinValley': [(24, 24, 'SeviiIslands67_DottedHoleDoor_Open', True)],
    'FiveIsland_RocketWarehouse': [(26, 20, 'SilphCo_Arrow_Up', False), (27, 20, 'SilphCo_Arrow_Up', False)],
}
WARP_FLAGS = {('FiveIsland_Meadow', 0): 'rocket_warehouse_open', ('SixIsland_RuinValley', 0): 'dotted_hole_open'}
