"""
The story of One, Two and Three Island: Bill fetches the player from Cinnabar, Celio and the METEORITE, Lostelle and
the bikers, the RUBY, and Celio's machine. frlg_sevii_south.py has Four to Seven Island and the SAPPHIRE,
frlg_sevii_legends.py Navel Rock, Birth Island and Trainer Tower; `SCENES` here puts the three together for
build_kanto_frlg.py.

FRLG keeps the story in a dozen scene variables; here it is flags, all false in a new game:

    sevii_bill_waiting      Bill stands by Cinnabar's Pokémon Center: the player had no time for him
    sevii_ship_at_cinnabar  the ferry lies at Cinnabar; sevii_bill_came: Bill sailed over with the player
    oak_visited_pallet      Oak looked at the Pokédex in Pallet Town; oak_leads_to_lab: he is taking the player to his lab
    sevii_bill_leads        he leads the way from One Island's harbor to its Pokémon Center
    sevii_started           met Celio: METEORITE and TRI-PASS
    sevii_bill_here         Bill works on the machine with Celio
    lostelle_missing        her father asked for help; three_island_bikers: the gang is in town
    lostelle_rescued        (Berry Forest); sevii_meteorite_given: her father has it
    sevii_detour_finished   Bill went home
    sevii_gem_quest         with the NATIONAL DEX: Celio needs the RUBY, Rockets dig at Mt. Ember (ember_rockets)
    recovered_ruby          (Ruby Path); sevii_rainbow_pass: Celio has it and gave the pass
    recovered_sapphire      (Rocket Warehouse); sevii_linked: the machine is linked with Hoenn, the story is over

A scene that stands on the outdoor map names its places (`spot`), for the script knows only the whole map's tiles.
Different from FRLG: a deliveryman in One Island's Pokémon Center has the two tickets MYSTERY GIFT gave out; the Game
Corner's minigames and Celio's trades need a link cable and aren't here.
"""
import frlg_sevii as V
import frlg_sevii_legends as L
import frlg_sevii_south as F
from frlg_doors import _metatiles
from frlg_script import (at_landing, bang, bgm, braille, c, enter, face, flag, give, gone, has, iff, ifv, look, on_load, par, sign,
                         sound, spot, take, var, wait, walk, when)

CENTER, CORNER = V.CENTER, 'TwoIsland_JoyfulGameCorner'
BILL, CELIO = 'OneIslandBill', 'OneIslandCelio'
OUTSIDE = 'KantoWorld'


# ── One Island's Pokémon Center ─────────────────────────────────────────────

def _celio(k):
    """What Celio says, latest part of the story first."""
    s = k.say(f'{CENTER}_Text_')
    favor = k.ask(f'{CENTER}_Text_MayIAskOneMoreFavor', [], [s('PleaseINeedYourHelp')])
    ruby = [s('OhThats'), s('HandedRubyToCelio'), look(CELIO, 'up'), wait(500), sound('pc_on'), take('ruby'),
            flag('sevii_rainbow_pass'), wait(500), look(CELIO, 'left'), favor, s('AnotherGemstoneInSeviiIslands'),
            take('tri_pass'), s('ReturnedTriPassForRainbowPass'), give('rainbow_pass'), s('ObtainedExtraMapPage'),
            s('PassLetYouGetToAllIslands')]
    sapphire = [s('HandedSapphireToCelio'), sound('key_item_get'), take('sapphire'), s('ThankYouGiveMeTime'),
                look(CELIO, 'up'), wait(500), s('OkayThisIsGood'), wait(1000), look(CELIO, 'left'), wait(400), look(CELIO, 'up'),
                wait(800), sound('pc_on'), flag('sevii_linked'), flag('hide_cerulean_cave_guard'), wait(600), s('LinkedUpWithLanette'),
                face(CELIO, 'player'), s('ManagedToLinkWithHoennThankYou')]
    quest = [s('CelioCaughtMoreMonMaybeICanBeUseful'), look(CELIO, 'up'), s('YoullBeTradingFromTrainersFarAway'),
             face(CELIO, 'player'), s('NeedsSpecialGemstone'), flag('sevii_gem_quest'), flag('ember_rockets')]
    facts = ('BillsFirstMonWasAbra', 'BillsHometownInGoldenrod', 'BillCantStomachMilk')
    rumors = [iff('celio_wished_luck', [
        s('CelioHearingRumorsAboutYou'), c('random_var', key='celio_fact', values=list(facts)),
        *[ifv('celio_fact', f, [s(f)]) for f in facts]], [s('WishYouBestOfLuck'), flag('celio_wished_luck')])]
    out = [s('SorryForBeingPoorHost')]
    for key, then in (('sevii_detour_finished', [s('CelioImModifyingMyNetworkMachine')]),):
        out = [iff(key, [iff('national_dex', quest, then)], out)]
    for key, then in (('sevii_gem_quest', [s('TryingToFindGem')]), ('recovered_ruby', ruby),
                      ('sevii_rainbow_pass', [s('PassLetYouGetToAllIslands')]), ('recovered_sapphire', sapphire), ('sevii_linked', rumors)):
        out = [iff(key, then, out)]
    return out


def _bill(k):
    s = k.say(f'{CENTER}_Text_')
    return [iff('sevii_meteorite_given', [s('GotPCWorkingStrollAWhileMore')], [s('HmmHowAboutLikeThis')])]


def _meeting(k, fm):
    """Bill brings the player to Celio."""
    s, (px, py) = k.say(f'{CENTER}_Text_'), fm.pad
    return [
        flag('sevii_bill_waiting', False), flag('sevii_bill_leads', False),
        c('spawn_npc', name=BILL, texture='bill', x=px + 9, y=py + 7, facing='up', script=_bill(k)),
        wait(300), par([walk(BILL, 'right*5', 'up'), look(BILL, 'right')],
                       [wait(300), c('move_player', x=px + 14, y=py + 7), look('player', 'up')]),
        s('BillHeyThereCelio'), look('player', 'right'), bang(CELIO), look(CELIO, 'left'), wait(300),
        s('CelioCantBelieveYouCameOut'), s('BillHowsYourResearchComing'), look(BILL, 'down'), look('player', 'up'),
        s('ThisIsMyBuddyCelio'), look(BILL, 'right'), look('player', 'right'),
        iff('defeated_rival_champion', [s('PlayerIsReigningPokemonChamp')], [s('PlayerIsRisingPokemonChamp')]),
        look(CELIO, 'down'), s('CelioThatsReallyImpressive'), s('BillBringMeUpToSpeed'), look(CELIO, 'left'),
        s('CelioPCsCantLinkWithYours'), look(BILL, 'up'), s('BillLetMeHelpYou'), look(BILL, 'down'), look('player', 'up'),
        s('CanYouDeliverThisMeteoritePlayer'), give('meteorite'), look(CELIO, 'down'), s('CelioPleaseTakeThis'), give('tri_pass'),
        s('PassLetsYouTravelBetweenIslands'),
        has('town_map', [s('ReceivedExtraPageForTownMap')], [give('town_map')]),
        s('BillCatchYouLater'), look(BILL, 'up'), look(CELIO, 'up'), flag('sevii_started'), flag('sevii_bill_here')]


def _going_home(k, fm):
    """The machine runs with Kanto: Bill and the player sail back to Cinnabar."""
    s, (px, py) = k.say(f'{CENTER}_Text_'), fm.pad
    b = k.say('CinnabarIsland_Text_')
    return [iff('sevii_detour_finished', [], [
        bang(BILL), s('BillOhHeyPlayer'), c('move_player', x=px + 13, y=py + 7), look('player', 'right'), s('BillWeGotItDone'),
        look('player', 'down'), s('CelioJobWentQuick'), look(BILL, 'down'), look(CELIO, 'up'), s('BillYouveLearnedALot'),
        s('CelioOhReallyEhehe'), look(BILL, 'left'), look('player', 'right'), s('BillWeShouldHeadBackToKanto'), look(BILL, 'down'),
        look(CELIO, 'left'), look('player', 'down'), s('CelioPromiseIllShowYouAroundSometime'),
        flag('sevii_detour_finished'), flag('sevii_bill_here', False),
        par([walk('player', 'left*4')], [wait(300), walk(BILL, 'left*4')]), sound('door'), *gone(BILL),
        flag('sevii_ship_at_cinnabar'), *V.crossing('ONE ISLAND', 'CINNABAR'), c('warp_player', map=OUTSIDE, anchor='CinnabarFerryLanding'),
        c('spawn_npc', name='CinnabarBillLeaving', texture='bill', anchor='CinnabarBillLeaves', facing='up', script=[]),
        look('player', 'down'), wait(300), b('IfYouHaveTriPassYouCanGoAgain'),
        walk('CinnabarBillLeaving', 'down*6'), *gone('CinnabarBillLeaving'), flag('sevii_ship_at_cinnabar', False)])]


def _tickets(k):
    """FRLG hands the two tickets out over MYSTERY GIFT, by a deliveryman upstairs; here he comes once the story is over."""
    def one(item, place):
        return [c('text', text='Thank you for using the MYSTERY\nGIFT System.'),
                c('text', text='You must be {player}.\nThere is a ticket here for you.'), give(item),
                c('text', text='It appears to be for use at the\nVERMILION CITY port.\n\nWhy not give it a try and see what\nit is about?')]
    return [iff('got_mystic_ticket', [iff('got_aurora_ticket', [
        c('text', text='Thank you for using the MYSTERY\nGIFT System.')], [*one('aurora_ticket', 'BIRTH ISLAND'), flag('got_aurora_ticket')])],
        [*one('mystic_ticket', 'NAVEL ROCK'), flag('got_mystic_ticket')])]


def _one_center(k, fm):
    s, (px, py) = k.say(f'{CENTER}_Text_'), fm.pad
    here = [
        k.npc(CELIO, fm, 'Celio', _celio(k)),
        k.npc(BILL, fm, 'Bill', _bill(k), when('eq', 'sevii_bill_here')),
        k.npc('OneIslandCrushGirl', fm, 'CrushGirl', [
            iff('sevii_linked', [s('TradedWithFarAwayBoyfriend')], [s('WishICouldTradeWithBoyfriend')])]),
        ('OneIslandDeliveryman', 'npc', px + 4, py + 7, 1, 1, {
            'overworld-texture': 'mg_deliveryman', 'facing-direction': 'right', 'script-repeatable': True,
            'script': _tickets(k), 'only_if': when('eq', 'sevii_linked')}),
        on_load('OneIslandMeeting', [iff('sevii_started', [], _meeting(k, fm))], when('eq', 'sevii_bill_came')),
        on_load('OneIslandReady', [iff('sevii_detour_finished', [], [
            c('warp_npc', character=BILL, x=px + 14, y=py + 7), c('warp_npc', character=CELIO, x=px + 14, y=py + 8),
            look(BILL, 'left'), look(CELIO, 'left')])], when('eq', 'sevii_meteorite_given'), background=True),
        enter('OneIslandGoingHome', px + 12, py + 6, _going_home(k, fm), when('eq', 'sevii_meteorite_given'), h=4),
        ('OneIslandMachineRuby', 'rockBarrier', px + 13, py + 4, 1, 1, {'flag': 'sevii_rainbow_pass'}),
        ('OneIslandMachineLink', 'rockBarrier', px + 14, py + 4, 3, 1, {'flag': 'sevii_linked'}),
    ]
    machine = [iff('sevii_linked', [s('MachineLinkedWithKantoAndHoenn')], [
        iff('sevii_detour_finished', [s('MachineLinkedWithKanto')], [s('MachineUnderAdjustment')])])]
    k.machine = [b for b in fm.json['bg_events'] if str(b.get('script', '')).endswith('NetworkMachine')]
    return here + [sign(f'OneIslandMachine{i}', b['x'], b['y'], machine) for i, b in enumerate(k.machine, 1)]


# ── Outside, One Island and Cinnabar ────────────────────────────────────────

def _one_island(k, fm):
    px, py = fm.pad
    return [
        ('OneIslandBillOutside', 'npc', px + 12, py + 16, 1, 1, {
            'overworld-texture': 'bill', 'facing-direction': 'down', 'only_if': when('eq', 'sevii_bill_leads'),
            'script-repeatable': True, 'script': [c('text', text=k.t('OneIsland_Text_BillLetsGoSeeCelio'))]}),
        on_load('OneIslandBillLeads', [at_landing('OneIslandW3', [
            look('player', 'up'), c('text', text=k.t('OneIsland_Text_BillLetsGoSeeCelio')), flag('sevii_bill_leads', False),
            par([walk('OneIslandBillOutside', 'up*4', 'right*2', 'up*6'), *gone('OneIslandBillOutside')],
                [wait(300), walk('player', 'up*5', 'right*2', 'up*5')]),
            c('warp_player', map='KantoOneIslandPokemonCenterF1', anchor='OneIslandPokemonCenterF1W0')])], when('eq', 'sevii_bill_leads'))]


def cinnabar(k):
    """Bill on Cinnabar, in FRLG's tiles: outside the gym with Blaine beaten, then by the Pokémon Center if he has to wait."""
    s, name = k.say('CinnabarIsland_Text_'), 'CinnabarBill'

    def aside(who):         # from the gym's door, clear of the Mart's roof
        return c('move_npc', character=who, anchor='CinnabarFerryLanding', noclip=True)

    def asks(who, wait_there):
        return [k.ask('CinnabarIsland_Text_ComeWithMeToOneIsland', [
            s('AllRightLetsGo'), c('spawn_npc', name='CinnabarShipComes', texture='seagallop', anchor='CinnabarShipFrom', facing='down', script=[]),
            c('move_npc', character='CinnabarShipComes', anchor='CinnabarShipDock', speed=6, noclip=True, through_people=True), wait(300),
            s('MyPalsBoatArrived'), flag('sevii_bill_waiting', False), flag('sevii_bill_leads'), flag('sevii_bill_came'),
            *([aside(who)] if who == name else []), c('move_npc', character=who, anchor='CinnabarBillLeaves', noclip=True), *gone(who),
            c('move_player', anchor='CinnabarFerryLanding'), *V.crossing('CINNABAR', 'ONE ISLAND'),
            c('warp_player', map='KantoOneIslandHarbor', anchor=V.landing('OneIsland_Harbor'))], wait_there)]
    waits = [s('IllBeWaitingInPokeCenter'), flag('sevii_bill_waiting')]
    comes = [iff('sevii_started', [], [iff('sevii_bill_waiting', [], [
        c('spawn_npc', name=name, texture='bill', anchor='CinnabarBillArrives', facing='up', script=[]),
        look('player', 'down'), bang(name), s('HeyIfItIsntPlayer'), c('walk_to_char', character1=name, character2='player'),
        face('player', name), *asks(name, [
            *waits, aside(name), walk(name, 'down*7'), *gone(name)])])])]
    return [
        enter('CinnabarBillComes', 19, 5, comes, when('eq', 'has_volcanobadge'), w=3, h=2),
        spot('CinnabarBillArrives', 20, 7, 'up'), spot('CinnabarBillLeaves', 21, 8, 'up'),
        spot('CinnabarShipFrom', 30, 7), spot('CinnabarShipDock', 23, 7),
        V.ship('CinnabarShip', 23, 7, only_if=when('eq', 'sevii_ship_at_cinnabar')),
        ('CinnabarFerryLanding', 'warpLocation', 21, 7, 1, 1, {'warp-dir': 'down'}),
        ('CinnabarBillWaiting', 'npc', 16, 12, 1, 1, {
            'overworld-texture': 'bill', 'facing-direction': 'down', 'only_if': when('eq', 'sevii_bill_waiting'),
            'script-repeatable': True, 'script': asks('CinnabarBillWaiting', [s('IllBeWaitingInPokeCenter')])})]


RATINGS = tuple(range(10, 141, 10))     # prof_pc.c: under each of these he has a word of his own


def _rating(k):
    """What Oak says of the POKéDEX."""
    s = k.say('PokedexRating_Text_')
    word = iff('dex_kanto_complete', [s('Complete')], [s('LessThan150')])      # complete without MEW
    for n in reversed(RATINGS):
        word = iff('dex_kanto_caught', [s(f'LessThan{n}')], [word], value=str(n), comparison='lt')
    return [s('SeenXOwnedY', STR_VAR_1='{flag:dex_kanto_seen}', STR_VAR_2='{flag:dex_kanto_caught}'), word, iff('national_dex', [
        s('NationalDexSeenXOwnedY', STR_VAR_1='{flag:dex_seen}', STR_VAR_2='{flag:dex_caught}'),
        iff('dex_national_complete', [s('YouveCompletedDex')], [s('LookForwardToFilledNationalDex')])])]


def pallet(k):
    """Oak in Pallet Town (laid out our way, not FRLG's) comes from his lab as the player leaves home after the League: once, to see the POKéDEX."""
    s, oak = k.say('PalletTown_Text_'), 'PalletOakVisits'
    leaves = [walk(oak, 'right*6', 'down*5', 'right*4', 'up'), *gone(oak)]
    follow = [
        s('CaughtXImpressiveFollowMe', STR_VAR_2='{flag:dex_kanto_caught}'), flag('oak_leads_to_lab'),
        par([walk(oak, 'right*6', 'down*5', 'right*4'), look(oak, 'up')],
            [wait(400), walk('player', 'down', 'right*6', 'down*5', 'right*3')]),
        sound('door'), walk(oak, 'up'), *gone(oak), walk('player', 'right'), look('player', 'up'),
        c('warp_player', map='KantoProfessorLab', anchor='PalletTownEntry', variant='oak_checks_dex')]
    return [
        spot('PalletOakVisitsFrom', 16, 14),
        on_load('PalletOakSeesDex', [iff('oak_visited_pallet', [], [at_landing('HeroHouseF1Exit', [
            flag('oak_visited_pallet'), bgm('prof_oak_theme'),
            c('spawn_npc', name=oak, texture='professor_oak', anchor='PalletOakVisitsFrom', facing='left', script=[]),
            walk(oak, 'left*4', 'up*5', 'left*6'), look(oak, 'up'), look('player', 'down'),
            iff('sevii_started', [s('OakLetMeSeePokedex'), wait(500), iff('dex_kanto_caught', follow, [
                s('CaughtXPuttingInHonestEffort', STR_VAR_2='{flag:dex_kanto_caught}'), *leaves, bgm()], value='60', comparison='gte')],
                [s('OakYouEnjoyingTraveling'), *leaves, bgm()])])])],
            when('eq', 'defeated_rival_champion'))]


def lab(k):
    """Oak in his lab (its location's tiles) once the League is won: he rates the POKéDEX, and makes it the NATIONAL DEX with
    One Island seen and sixty POKéMON caught, whether he fetched the player in Pallet Town or is asked here."""
    s, oak = k.say('PalletTown_ProfessorOaksLab_Text_'), 'ProfLabOak'
    scene = [
        s('OakSightingsOfRareMons'),
        c('spawn_npc', name='DexRival', texture='gary', anchor='PalletTownEntry', facing='up', script=[]), bgm('encounter_rival'),
        walk('DexRival', 'up*2', 'left', 'up*6'), look('DexRival', 'right'), look('player', 'left'),
        s('RivalJustLetMeHandleEverything'), look('DexRival', 'up'), s('OakNeedYourHelpTooNeedToSeePokedexes'), look('player', 'up'),
        s('OakTookBothPokedexUnits'), walk(oak, 'left', 'up'), look(oak, 'up'),
        c('show_placeable', name='pokedex1'), c('show_placeable', name='pokedex2'), wait(1000),
        s('OakNowTheseUnitsCanRecordMoreData'), c('hide_placeable', name='pokedex1'), c('hide_placeable', name='pokedex2'),
        walk(oak, 'down', 'right'), look(oak, 'down'), sound('key_item_get'), s('PlayersPokedexWasUpgraded'), flag('national_dex'),
        s('OakMustReallyWorkToFillPokedex'), s('RivalIllCompleteThePokedex'), bgm('rival_exit'),
        walk('DexRival', 'down*6', 'right', 'down*2'), *gone('DexRival'), bgm()]
    asked = [s('OakFavorToAskYouPlayer'), c('move_player', anchor='playerAnchor'), look('player', 'up'), look(oak, 'down'), *scene]
    champion = when('eq', 'defeated_rival_champion')
    return [
        (oak, 'npc', 7, 4, 1, 1, {'overworld-texture': 'professor_oak', 'facing-direction': 'down', 'only_if': champion,
                                  'script-repeatable': True, 'script': [
            c('text', text=k.t('PokedexRating_Text_HowIsPokedexComingAlong')), *_rating(k),
            iff('national_dex', [], [iff('sevii_started', [iff('dex_kanto_caught', asked, value='60', comparison='gte')])])]}),
        on_load('ProfLabNationalDex', [flag('oak_leads_to_lab', False), iff('national_dex', [], [
            c('move_player', anchor='playerAnchor'), look('player', 'up'), look(oak, 'down'), *scene])],
            when('eq', 'oak_leads_to_lab'))]


# ── Two Island ──────────────────────────────────────────────────────────────

def _corner(k, fm):
    s, (px, py) = k.say(f'{CORNER}_Text_'), fm.pad
    dad, girl, biker = 'JoyfulDaddy', 'JoyfulLostelle', 'JoyfulBiker'
    first = [
        walk(dad, 'left', 'right*2'), look(dad, 'up'), s('WhereHasLostelleGottenTo'), look(dad, 'down'), bang(dad), wait(300),
        c('walk_to_char', character1=dad, character2='player'), face('player', dad), s('PleaseHelpFindLostelle'),
        sound('door'), c('move_player', x=px + 3, y=py + 7), look('player', 'right'), bgm('encounter_boy'),
        c('spawn_npc', name=biker, texture='biker', x=px + 5, y=py + 7, facing='up', script=[]),
        look(biker, 'left'), wait(300), look(biker, 'right'), wait(300), s('IsThisOnlyThreeIsland'), s('ThisIsTwoIslandMoveIt'),
        s('TheseIslandsAreConfusing'), look(biker, 'down'), sound('door'), *gone(biker), bgm(), wait(1000), s('PunkScuffedUpMyFloor'),
        flag('lostelle_missing'), flag('three_island_bikers'), flag('three_island_antibikers')]
    dad_says = [iff('sevii_meteorite_given', [s('IllGetGameCornerRunning')], [iff('lostelle_rescued', [
        s('ThisIsForMe'), s('HandedMeteoriteToLostellesDaddy'), take('meteorite'), s('OhThisIsFromBill'), give('moon_stone'),
        flag('sevii_meteorite_given')], [s('PleaseGoToThreeIsland')])])]
    return [
        k.npc(dad, fm, 'LostellesDaddy', dad_says),
        k.npc(girl, fm, 'Lostelle', [s('PleaseShowMeYouBeingCool')], when('eq', 'lostelle_rescued')),
        k.npc('JoyfulInfoMan', fm, 'InfoMan', [
            iff('lostelle_rescued', [s('GetGamesGoingSoon')], [s('NotRunningAnyGamesToday')])]),
        ('JoyfulBack', 'warpLocation', px + 6, py + 6, 1, 1, {'warp-dir': 'up'}),
        on_load('JoyfulFirstVisit', [iff('lostelle_missing', [], first)], when('eq', 'sevii_started'))]


def _two_island(k, fm):
    s = k.say('TwoIsland_Text_')
    goods = 'great_ball', 'fresh_water'
    stages = (   # flag, what he says once, the stock from then on
        ('sevii_linked', 'BringingItemsFromDistantLands', ('ultra_ball', 'great_ball', 'repeat_ball', 'timer_ball', 'lemonade', 'soda_pop',
                                                          'fresh_water', 'moomoo_milk', 'lava_cookie')),
        ('defeated_rival_champion', 'HopeYouGiveItYourBest', ('ultra_ball', 'great_ball', 'lemonade', 'soda_pop', 'fresh_water', 'moomoo_milk')),
        ('lostelle_rescued', 'AddedMerchandiseForLostelle', ('ultra_ball', 'great_ball', 'soda_pop', 'fresh_water')))
    out = [s('WelcomeToShopMerchandiseLimited'), c('open_shop', items=','.join(goods))]
    hello = c('text', text=k.t('Text_MayIHelpYou'))
    for i, (key, line, items) in reversed(list(enumerate(stages, 1))):
        shop = [iff(f'two_island_shop_{i}', [hello], [s(line), flag(f'two_island_shop_{i}')]), c('open_shop', items=','.join(items))]
        # a stage waits for the one before it, as in FRLG: the champion who never helped Lostelle gets the small stock
        out = [iff('lostelle_rescued', [iff(key, shop, out)] if key != 'lostelle_rescued' else shop, out)]
    clerk = k.event(fm, gfx='CLERK')['script']
    return [
        k.npc('TwoIslandClerk', fm, clerk, out),
        *[k.npc(f'TwoIsland{name}', fm, k.event(fm, gfx=gfx)['script'], [s(line)], when('eq', key)) for name, gfx, line, key in (
            ('Woman', 'WOMAN_1', 'ShopkeepersBrotherWorksGameCorner', 'lostelle_rescued'),
            ('Beauty', 'BEAUTY', 'BrunoCameToIslandWhileBack', 'defeated_rival_champion'),
            ('PokeManiac', 'POKE_MANIAC', 'BuyRareItemsHere', 'sevii_linked')) if _gfx(fm, gfx)]]


def _gfx(fm, gfx):
    return any(o.get('graphics_id') == f'OBJ_EVENT_GFX_{gfx}' for o in fm.json['object_events'])


def _starter_tutor(k, fm):
    """Two Island's old woman: the three ultimate moves, to a first POKéMON that leads the party and couldn't be fonder of its trainer."""
    def t(key, **fill):
        return c('text', text=k.t(f'Text_{key}', **fill))
    known = 'tutor_frenzy_plant', 'tutor_blast_burn', 'tutor_hydro_cannon'

    def all_known(then, other):
        return [iff(known[0], [iff(known[1], [iff(known[2], then, other)], other)], other)]
    no, teach = [t('YouRejectIt')], [t('JustMistaken')]
    for species, name, move, key in ((3, 'VENUSAUR', 'Frenzy Plant', known[0]), (6, 'CHARIZARD', 'Blast Burn', known[1]),
                                     (9, 'BLASTOISE', 'Hydro Cannon', known[2])):
        fill = {'STR_VAR_1': name, 'STR_VAR_2': move.upper()}
        yes = [t('LetMeConferUltimateMove', **fill),
               c('pokemon_service', service='move_tutor', move=move, flag=key, text=f'Teach {move.upper()} to {name}.'),
               iff(key, all_known([t('PassedOnEverythingIKnow')], [t('TaughtMove'), var('tutor_just_taught', 'yes')]), no)]
        teach = [c('if_party_has', lead=True, filter={'species': species, 'minFriendship': 255}, then=[iff(key, [t('JustMistaken')], [
            c('yes_no', text=k.t('Text_AllowMeToTeachMonUltimateMove', **fill), no=no, yes=[
                c('yes_no', text=k.t('Text_MoveCanOnlyBeLearnedOnce'), no=no, yes=yes)])])], **{'else': teach})]
    return [
        on_load('CapeBrinkTutorRests', [var('tutor_just_taught', '')], background=True),
        k.npc('CapeBrinkTutor', fm, 'StarterTutor', all_known([t('FeelRejuvenated')], [
            ifv('tutor_just_taught', 'yes', [t('MakeBestUseOfMove')], [t('UltimateMoveThatMon', STR_VAR_1='{lead}'), *teach])]))]


# ── Three Island ────────────────────────────────────────────────────────────

GANG = tuple(f'ThreeIslandBiker{i}' for i in range(1, 6))
CUE = 'ThreeIslandPaxton'


def _three_island(k, fm):
    s, (px, py), there = k.say('ThreeIsland_Text_'), fm.pad, when('eq', 'three_island_bikers')
    anti1, anti2 = 'ThreeIslandAntiBiker1', 'ThreeIslandAntiBiker2'
    b1, b2, b3, b4, b5 = GANG
    row = [look(anti1, 'right'), s('GoBackToKanto'), look(b1, 'left'), s('BossIsOnHisWay'), look(anti2, 'right'), s('GetOffIslandNow'),
           look(b3, 'left'), s('WhosGonnaMakeMe')]
    intro = [iff('three_island_boss_heard', [], [s(t) for t in (
        'AreYouBossGoBackToKanto', 'JustGotHerePal', 'FollowersRaisingHavoc', 'OughtToBeThankingUs', 'YouCowardsToughInPack')]
        + [flag('three_island_boss_heard')])]

    def goon(i, const):
        name = GANG[i - 1]
        return [walk(name, 'down'), s(f'Biker{i}Intro'), k.battle(const, f'ThreeIsland_Text_Biker{i}Defeat'), s(f'Biker{i}PostBattle')]
    fight = [
        look(b1, 'down'), bang(b1), wait(300), bgm('encounter_boy'),
        k.ask('ThreeIsland_Text_WannaMakeSomethingOfYourStaring', [
            *goon(1, 'TRAINER_BIKER_GOON'), *goon(2, 'TRAINER_BIKER_GOON_2'), *goon(3, 'TRAINER_BIKER_GOON_3'),
            look(b3, 'left'), look(b4, 'down'), look(b5, 'down'), wait(750),
            c('walk_to_char', character1=CUE, character2='player'), face('player', CUE), s('PaxtonIntro'),
            k.battle('TRAINER_CUE_BALL_PAXTON', 'ThreeIsland_Text_PaxtonDefeat'), s('PaxtonPostBattle'),
            flag('three_island_bikers', False), flag('three_island_bikers_beaten'),
            c('fade_out', duration=500), *gone(CUE, *GANG, 'ThreeIslandBiker6'), wait(300), c('fade_in', duration=500), bgm()],
            [s('ThatsSmart'), walk('player', 'down'), look(b1, 'left'), bgm()])]
    thanks = [iff('three_island_full_restore', [s('YouveGotImpressiveMons')], [
        s('ThankYouOhYourMonGotHurt'), give('full_restore'), flag('three_island_full_restore')])]
    k.event(fm, 'Biker'), k.event(fm, 'Biker6')

    def biker(name, x, y, script, **look_):
        return (name, 'npc', px + x, py + y, 1, 1, {'overworld-texture': 'biker', 'script-repeatable': True, 'script': script, 'only_if': there,
                                                    **(look_ or {'facing-direction': 'left'})})
    return [
        *[biker(n, x, y, row) for n, (x, y) in zip(GANG, ((9, 24), (10, 24), (9, 23), (10, 22), (11, 23)))],
        biker('ThreeIslandBiker6', 15, 31, [s('IslandBelongsToUs')], **{'move': True, 'move-radius-x': 1, 'move-radius-y': 0, 'move-rate': 1800}),
        (CUE, 'npc', px + 8, py + 24, 1, 1, {'overworld-texture': 'biker', 'facing-direction': 'left', 'script-repeatable': True, 'script': row, 'only_if': there}),
        k.npc(anti1, fm, 'AntiBiker1', [iff('three_island_bikers_beaten', thanks, row)], when('eq', 'three_island_antibikers')),
        k.npc(anti2, fm, 'AntiBiker2', [iff('three_island_bikers_beaten', [s('LostelleWentOffTowardsBondBridge')], row)], when('eq', 'three_island_antibikers')),
        enter('ThreeIslandBossArrives', px + 7, py + 27, intro, there, w=5),
        enter('ThreeIslandGang', px + 7, py + 26, fight, there, w=5)]


def _forest(k, fm):
    s, girl = k.say('ThreeIsland_BerryForest_Text_'), 'BerryForestLostelle'
    hypno = {'propertytype': 'trainer-pokemon', 'type': 'class', 'value': {'species': 97, 'level': 30}}
    return [
        k.npc(girl, fm, 'Lostelle', [
            s('HelpScaryPokemon'), bang(girl), look(girl, 'left'), wait(300), look(girl, 'right'), wait(300), s('HereItComesAgain'),
            c('cry', species='97'), wait(600), c('start_battle', type='wild', team=[hypno]), face(girl, 'player'),
            s('ThankYouHaveThis'), give('iapapa_berry'), s('LetsGoHome'), flag('lostelle_rescued'), flag('three_island_antibikers', False),
            c('warp_player', map=f'Kanto{CORNER.replace("_", "")}', anchor='JoyfulBack'),
            k.say(f'{CORNER}_Text_')('YouRescuedLostelle'), k.say(f'{CORNER}_Text_')('LostelleItsOkayDaddy'), look('JoyfulLostelle', 'down'),
        ], when('nin', 'lostelle_rescued'))]


def _three_house(k, fm):
    """Lostelle at home, once she is found."""
    s = k.say(f'{fm.name}_Text_')
    o = k.event(fm, gfx='LITTLE_GIRL')
    text = k.scripts.first_text(o['script'])
    return [k.npc('ThreeIslandLostelle', fm, o['script'], [c('text', text=text)], when('eq', 'lostelle_rescued'))] if text else []


def _port(k, fm):
    out = []
    for i, o in enumerate((o for o in fm.json['object_events'] if o['graphics_id'].endswith('_BIKER')), 1):
        text = k.scripts.first_text(o['script'])
        k.asked.add(o['script'])
        out.append(k.npc(f'ThreeIslandPortBiker{i}', fm, o['script'], [c('text', text=text)], when('eq', 'three_island_bikers')))
    return out


def _tunnel(k, fm):
    """The prospector digs at the end of the short tunnel, and is through to the other side with the National Dex."""
    s = k.say('ThreeIsland_DunsparceTunnel_Text_')
    (px, py), dug = fm.pad, 'national_dex'
    return [
        k.npc('DunsparceProspectorDigging', fm, 'Prospector', [s('ProspectingForGold')], when('nin', dug),
              x=px + 6, y=py + 3, **{'facing-direction': 'right'}),
        k.npc('DunsparceProspector', fm, 'Prospector', [iff('dunsparce_nugget', [s('ThatsANugget')], [
            s('StruckGoldThisIsForYou'), give('nugget'), flag('dunsparce_nugget')])], when('eq', dug)),
        ('DunsparceTunnelRock', 'rockBarrier', px, py, UNDUG, fm.h - 2 * py, {'flag': dug})]


# ── Mt. Ember ───────────────────────────────────────────────────────────────

def _ember(k, fm):
    s, (px, py), there = k.say('MtEmber_Exterior_Text_'), fm.pad, when('eq', 'ember_rockets')
    g1, g2 = 'MtEmberRocket1', 'MtEmberRocket2'
    password = [iff('ember_password_heard', [], [
        s('PunchedThroughAtLast'), s('WhatsPasswordAgain'), wait(300), s('FirstPasswordGoldeen'), look(g1, 'down'), bang(g1), wait(300),
        look(g2, 'down'), s('SnoopsBeenListeningIn'), flag('ember_password_heard')])]
    leave = [iff(f'trainer_defeated_{g1}', [iff(f'trainer_defeated_{g2}', [
        s('WellRegroupDontStepInsideThere'), c('fade_out', duration=500), *gone(f'trainer_{g1}', f'trainer_{g2}'),
        flag('ember_rockets', False), wait(300), c('fade_in', duration=500)])])]
    out = [enter('MtEmberPassword', px + 37, py + 43, password, there, w=3),
           ('MtEmberCave', 'rockBarrier', px + 42, py + 39, 1, 1, {'flag': 'sevii_gem_quest'})]
    for i, (name, const, idle) in enumerate(((g1, 43, 'WellTryDiggingHere'), (g2, 44, 'YoureInTheWayGetLost')), 1):
        out += [k.npc(f'{name}Digging', fm, f'Grunt{i}', [s(idle)], when('nin', 'sevii_gem_quest')),
                k.trainer(name, fm, f'Grunt{i}', f'TRAINER_TEAM_ROCKET_GRUNT_{const}',
                          [f'MtEmber_Exterior_Text_Grunt{i}{x}' for x in ('Intro', 'Defeat', 'PostBattle')], there,
                          **{'encounter-music': 'rocket', 'post-defeat-script': [s(f'Grunt{i}PostBattle'), *leave]})]
    return out


def _ruby(k, fm):
    o = k.event(fm, gfx='RUBY')
    k.asked.add(o['script'])
    px, py = fm.pad
    return [
        ('RubyPathRuby', 'npc', o['x'], o['y'], 1, 1, {
            'overworld-texture': 'ruby', 'facing-direction': 'down', 'script-repeatable': True,
            'only_if': when('nin', 'recovered_ruby'), 'script': [give('ruby'), flag('recovered_ruby'), *gone('RubyPathRuby')]}),
        sign('RubyPathBraille', px + 7, py + 2, [braille(
            'EVERYTHING', 'HAS MEANING', 'EXISTENCE', 'HAS MEANING', 'BEING ALIVE', 'HAS MEANING', 'HAVE DREAMS', 'USE POWER.')])]


def _alphabet(k, fm):
    """The braille alphabet on the wall of the Ruby Path."""
    letters = {'Period': '.', 'Comma': ','}
    return [sign(f'RubyPathBraille{i}', b['x'], b['y'], [braille(letters.get(what, what))])
            for i, b in enumerate(fm.json['bg_events'], 1) if (what := b['script'].split('_EventScript_Braille')[-1])]


def _spa(k, fm):
    o = k.event(fm, gfx='BLACK_BELT')
    text = k.scripts.first_text(o['script'])
    return [k.npc('EmberSpaBlackBelt', fm, o['script'], [c('text', text=text)], when('eq', 'sevii_linked'))]


def _shops(k, n, fm):
    """The marts' clerks."""
    if not n.endswith('_Mart') or not _gfx(fm, 'CLERK'):
        return []
    o = k.event(fm, gfx='CLERK')
    return [k.npc(f'{n.replace("_", "")}Clerk', fm, o['script'], [c('open_shop', items=k.stock(fm))])]


SCENES = {
    CENTER: _one_center, 'OneIsland': _one_island, CORNER: _corner, 'TwoIsland': _two_island, 'TwoIsland_CapeBrink_House': _starter_tutor,
    'TwoIsland_House': lambda k, fm: [k.npc('TwoIslandMoveManiac', fm, 'MoveManiac', [c('pokemon_service', service='move_relearner')])],
    'ThreeIsland': _three_island, 'ThreeIsland_Port': _port, 'ThreeIsland_BerryForest': _forest, 'ThreeIsland_House1': _three_house,
    'ThreeIsland_DunsparceTunnel': _tunnel, 'MtEmber_Exterior': _ember, 'MtEmber_RubyPath_B4F': _alphabet, 'MtEmber_RubyPath_B5F': _ruby, V.SPA: _spa,
    **F.SCENES, **L.SCENES,
}

# What a rockBarrier covers: map → [(x, y, the metatile once its flag is set, blocks before?)]; the map as FRLG has it is the 'before'.
CHANGES = {
    CENTER: [(13, 4, 'PokemonCenter_NetworkMachine_Ruby', True), (16, 4, 'PokemonCenter_NetworkMachine_Sapphire', True),
             (14, 4, 'PokemonCenter_NetworkMachine_ScreenLeft_On', True), (15, 4, 'PokemonCenter_NetworkMachine_ScreenRight_On', True)],
    'MtEmber_Exterior': [(42, 39, 'MtEmber_CaveEntrance', True)],
    **F.CHANGES,
}
# Dunsparce Tunnel's columns that are rock until it is dug out. The rest is open from the start: its east door leads there.
TUNNEL, UNDUG = 'ThreeIsland_DunsparceTunnel', 21
WARP_FLAGS = {('MtEmber_Exterior', 5): 'sevii_gem_quest', **F.WARP_FLAGS}


def objects(n, fm, k):
    """[(name, type, x, y, w, h, props)] for map `n`, in `fm`'s tiles; `k`: the frlg_script.Ctx."""
    return (SCENES[n](k, fm) if n in SCENES else []) + (_shops(k, n, fm) if n in V.MAPS else [])


def placed(fmaps, k):
    """The FRLG scripts of everybody `objects` places: the event importer leaves them out."""
    for n, fm in fmaps.items():
        objects(n, fm, k)
    return k.asked


def _blocks(layout):
    """The blocks of another layout of a map."""
    import build_kanto_frlg as B
    import frlg_decomp
    import struct
    d = frlg_decomp.Decomp(str(B.DEFAULT_DECOMP))
    raw = (d.root / d.layouts()[layout]['blockdata_filepath']).read_bytes()
    return list(struct.unpack(f'<{len(raw) // 2}H', raw))


def after(n, fm):
    """Give an unpadded map the metatiles of the story's end; `cover` lays today's over them. Returns `fm`."""
    before = {}
    for x, y, name, blocks in CHANGES.get(n, ()):
        old = fm.blocks[y * fm.w + x]
        before[x, y] = old & 0x3FF, blocks
        solid = blocks and n == CENTER      # the machine stays solid, a cave or a door opens
        fm.blocks[y * fm.w + x] = old & 0xF000 | (0xC00 if solid else 0) | _metatiles()[f'METATILE_{name}']
    if n == TUNNEL:
        dug = _blocks('LAYOUT_THREE_ISLAND_DUNSPARCE_TUNNEL_DUG_OUT')
        before = {(i % fm.w, i // fm.w): (old & 0x3FF, bool(old & 0xC00)) for i, (old, new) in enumerate(zip(fm.blocks, dug))
                  if old != new and i % fm.w < UNDUG}
        fm.blocks[:] = dug
    BEFORE[n] = before
    return fm


BEFORE = {}

# The people a scene brings in itself, whom FRLG's map keeps ready without a script: (map, sprite).
SCENE_PEOPLE = {
    ('CinnabarIsland', 'BILL'), ('OneIsland', 'BILL'), (CENTER, 'BILL'), (CORNER, 'BIKER'), ('FourIsland', 'BLUE'),
    ('SixIsland_PokemonCenter_1F', 'BLUE'), ('FourIsland_IcefallCave_Back', 'ROCKET_M'), ('FiveIsland_ResortGorgeous', 'WOMAN_2'),
    ('FiveIsland_LostCave_Room10', 'WOMAN_2'), ('SixIsland_DottedHole_SapphireRoom', 'SCIENTIST'), ('NavelRock_Summit', 'HO_OH'),
    ('BirthIsland_Exterior', 'VAR_0'), *((f'TrainerTower_{n}F', 'TRAINER_TOWER_DUDE') for n in range(1, 9)),
    *((f'TrainerTower_{n}F', f'VAR_{i}') for n in range(1, 9) for i in range(4)),
}


def cover(n, cat, fm):
    """[(x, y, gid)] of the tiles before the story changed them, for the `ground` layer."""
    import build_kanto_frlg as B
    out = []
    for (x, y), (metatile, blocks) in BEFORE.get(n, {}).items():
        want = {'ge_collide': True} if blocks else {}
        gid = cat.get(B.key16(fm.pair.render(metatile, (0, 1), backdrop=True)), want, lambda p, want=want: p == want)
        out.append((fm.pad[0] + x, fm.pad[1] + y, gid))
    return out


def warp_only_if(n, i):
    """A cave or door that isn't open yet can't be used."""
    return when('eq', WARP_FLAGS[n, i]) if (n, i) in WARP_FLAGS else None
