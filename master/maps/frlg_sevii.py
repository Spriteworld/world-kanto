"""
The Sevii Islands' maps and the SEAGALLOP ferry between them and Vermilion City. Their story is in frlg_sevii_story.py
(One to Three Island), frlg_sevii_south.py (Four to Seven) and frlg_sevii_legends.py (Navel Rock, Birth Island).

Their outdoor maps sit in kanto.json's empty columns east of Kanto, further away than the camera sees, and are made
whole by build_kanto_frlg.py like any generated map. FRLG draws a map's border around it; ours is part of the location
(`FRAMES`), wide enough for the widest view: the sea around the islands, bare rock around Mt. Ember.
"""
import copy

from frlg_script import c as _c, has, iff, ifv, sound, var

NAMES = {   # FRLG map → our location, where loc_name's own answer reads badly
    'OneIsland_KindleRoad': 'KindleRoad',
    'OneIsland_TreasureBeach': 'TreasureBeach',
    'MtEmber_Exterior': 'MtEmber',
    'OneIsland_KindleRoad_EmberSpa': 'EmberSpa',
    'TwoIsland_CapeBrink': 'CapeBrink', 'TwoIsland_CapeBrink_House': 'CapeBrinkHouse',
    'ThreeIsland_BondBridge': 'BondBridge', 'ThreeIsland_BerryForest': 'BerryForest',
    'ThreeIsland_DunsparceTunnel': 'DunsparceTunnel',
    'FiveIsland_WaterLabyrinth': 'WaterLabyrinth', 'FiveIsland_ResortGorgeous': 'ResortGorgeous',
    'FiveIsland_ResortGorgeous_House': 'ResortGorgeousHouse', 'FiveIsland_Meadow': 'FiveIsleMeadow',
    'FiveIsland_MemorialPillar': 'MemorialPillar', 'FiveIsland_RocketWarehouse': 'RocketWarehouse',
    'SixIsland_WaterPath': 'WaterPath', 'SixIsland_WaterPath_House1': 'WaterPathHouse1',
    'SixIsland_WaterPath_House2': 'WaterPathHouse2', 'SixIsland_GreenPath': 'GreenPath',
    'SixIsland_OutcastIsland': 'OutcastIsland', 'SixIsland_RuinValley': 'RuinValley',
    'SixIsland_PatternBush': 'PatternBush', 'SixIsland_AlteringCave': 'AlteringCave',
    'SevenIsland_TrainerTower': 'TrainerTower', 'SevenIsland_SevaultCanyon_Entrance': 'CanyonEntrance',
    'SevenIsland_SevaultCanyon': 'SevaultCanyon', 'SevenIsland_SevaultCanyon_House': 'SevaultCanyonHouse',
    'SevenIsland_SevaultCanyon_TanobyKey': 'TanobyKey', 'SevenIsland_TanobyRuins': 'TanobyRuins',
    'NavelRock_Exterior': 'NavelRock', 'BirthIsland_Exterior': 'BirthIsland',
    **{f'SevenIsland_TanobyRuins_{c}Chamber': f'{c}Chamber'
       for c in ('Monean', 'Liptoo', 'Weepth', 'Dilford', 'Scufib', 'Rixy', 'Viapois')},
    **{f'FourIsland_IcefallCave_{f}': f'IcefallCave{o}'
       for f, o in (('Entrance', 'Entrance'), ('1F', 'F1'), ('B1F', 'BF1'), ('Back', 'Back'))},
    **{f'FiveIsland_LostCave_{r}': f'LostCave{r}' for r in ('Entrance', *(f'Room{i}' for i in range(1, 15)))},
    **{f'SixIsland_DottedHole_{f}': f'DottedHole{o}' for f, o in (
        ('1F', 'F1'), ('B1F', 'BF1'), ('B2F', 'BF2'), ('B3F', 'BF3'), ('B4F', 'BF4'), ('SapphireRoom', 'SapphireRoom'))},
}

WIDTH = 904          # kanto.json's, in tiles
SEA, ROCK = 0x1d9, 0x351        # metatiles: FRLG's sea border, and Mt. Ember's plain rock

# Outdoor map → (where its FRLG (0, 0) is in kanto.json, (left, top, right, bottom) around it, the metatile there).
# The three of One Island join as FRLG connects them.
# One Island's own (0, 0). Kindle Road's top is level with Kanto's (row 11): any higher and KantoWorld's (0, 0) moves,
# and with it every place saved on it (worlds/kanto/worldOrigin.test.js).
_X, _Y = 480, 143
FRAMES = {
    'OneIsland': ((_X, _Y), (20, 132, 0, 0), SEA),
    'OneIsland_KindleRoad': ((_X + 24, _Y - 120), (0, 12, 20, 0), SEA),
    'OneIsland_TreasureBeach': ((_X, _Y + 20), (20, 0, 44, 12), SEA),
    'MtEmber_Exterior': ((_X, 332), (20, 12, 20, 12), ROCK),
    # The later islands, two columns of them east of One Island: each group joins as FRLG connects it, and its frames
    # cover every tile within a screen of it. No metatile: the map's own border pattern.
    'TwoIsland': ((788, 287), (20, 0, 20, 12), None),
    'TwoIsland_CapeBrink': ((812, 247), (44, 12, 20, 0), None),
    'ThreeIsland': ((676, 227), (0, 12, 44, 0), None),
    'ThreeIsland_Port': ((676, 267), (20, 0, 20, 12), None),
    'ThreeIsland_BondBridge': ((580, 227), (20, 12, 0, 20), None),
    'FourIsland': ((788, 331), (20, 12, 20, 12), None),
    'FiveIsland': ((628, 351), (68, 0, 0, 32), None),
    'FiveIsland_WaterLabyrinth': ((580, 331), (20, 0, 0, 0), None),
    'FiveIsland_Meadow': ((652, 351), (0, 20, 0, 52), None),
    'FiveIsland_MemorialPillar': ((676, 371), (0, 40, 20, 12), None),
    'FiveIsland_ResortGorgeous': ((628, 311), (68, 12, 20, 0), None),
    'SixIsland': ((836, 143), (44, 0, 0, 0), None),
    'SixIsland_WaterPath': ((860, 103), (0, 12, 20, 32), None),
    'SixIsland_GreenPath': ((788, 103), (20, 0, 0, 20), None),
    'SixIsland_RuinValley': ((812, 183), (20, 10, 0, 12), None),
    'SixIsland_OutcastIsland': ((788, 23), (20, 12, 48, 0), None),
    'SevenIsland': ((628, 63), (68, 0, 68, 0), None),
    'SevenIsland_TrainerTower': ((580, 23), (20, 12, 20, 0), None),
    'SevenIsland_SevaultCanyon_Entrance': ((628, 83), (44, 0, 0, 60), None),
    'SevenIsland_SevaultCanyon': ((652, 103), (0, 20, 92, 0), None),
    'SevenIsland_TanobyRuins': ((604, 183), (20, 0, 20, 12), None),
    'NavelRock_Exterior': ((858, 395), (20, 12, 20, 12), None),
    'BirthIsland_Exterior': ((788, 395), (20, 12, 20, 12), None),
}
MAPS = (*FRAMES, 'OneIsland_PokemonCenter_1F', 'OneIsland_House1', 'OneIsland_House2', 'OneIsland_Harbor',
        'OneIsland_KindleRoad_EmberSpa', 'MtEmber_SummitPath_1F', 'MtEmber_SummitPath_2F', 'MtEmber_SummitPath_3F',
        'MtEmber_Summit', *(f'MtEmber_RubyPath_{f}' for f in ('1F', 'B1F', 'B2F', 'B3F', 'B4F', 'B5F', 'B1F_Stairs', 'B2F_Stairs')),
        *(f'TwoIsland_{m}' for m in ('JoyfulGameCorner', 'House', 'PokemonCenter_1F', 'Harbor', 'CapeBrink_House')),
        *(f'ThreeIsland_{m}' for m in ('House1', 'House2', 'House3', 'House4', 'House5', 'PokemonCenter_1F', 'Mart', 'Harbor',
                                       'BerryForest', 'DunsparceTunnel')),
        *(f'FourIsland_{m}' for m in ('PokemonDayCare', 'PokemonCenter_1F', 'House1', 'House2', 'LoreleisHouse', 'Harbor',
                                      'Mart', 'IcefallCave_Entrance', 'IcefallCave_1F', 'IcefallCave_B1F', 'IcefallCave_Back')),
        *(f'FiveIsland_{m}' for m in ('PokemonCenter_1F', 'Harbor', 'House1', 'House2', 'ResortGorgeous_House',
                                      'RocketWarehouse', 'LostCave_Entrance', *(f'LostCave_Room{i}' for i in range(1, 15)))),
        *(f'SixIsland_{m}' for m in ('PokemonCenter_1F', 'Harbor', 'House', 'Mart', 'WaterPath_House1', 'WaterPath_House2',
                                     *(f'DottedHole_{f}' for f in ('1F', 'B1F', 'B2F', 'B3F', 'B4F', 'SapphireRoom')),
                                     'PatternBush', 'AlteringCave')),
        *(f'SevenIsland_{m}' for m in ('House_Room1', 'House_Room2', 'Mart', 'PokemonCenter_1F', 'Harbor',
                                       'SevaultCanyon_House', 'SevaultCanyon_TanobyKey', *(f'TanobyRuins_{c}Chamber' for c in (
                                           'Monean', 'Liptoo', 'Weepth', 'Dilford', 'Scufib', 'Rixy', 'Viapois')))),
        *(f'TrainerTower_{f}' for f in ('Lobby', '1F', '2F', '3F', '4F', '5F', '6F', '7F', '8F', 'Roof', 'Elevator')),
        *(f'NavelRock_{m}' for m in ('Harbor', '1F', 'B1F', 'Fork', 'Summit', 'Base', *(f'SummitPath_{i}F' for i in range(2, 6)),
                                     *(f'BasePath_B{i}F' for i in range(1, 12)))),
        'BirthIsland_Harbor')
# A warp there is left out: the Pokémon Centers' upstairs are the link rooms.
NOT_BUILT = tuple(f'MAP_{i}_ISLAND_POKEMON_CENTER_2F' for i in ('ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN'))

CENTER, SPA, EMBER = 'OneIsland_PokemonCenter_1F', 'OneIsland_KindleRoad_EmberSpa', 'MtEmber_Exterior'
FERRY_KANTO = 'VermilionCityFerry'     # the warpLocation the ferry lands on
MB_PC = 0x83


ISLES = ('ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'SIX', 'SEVEN')
RARE = {'NAVEL ROCK': ('NavelRock', 'mystic_ticket', 'OhMysticTicketTakeYouToNavelRock', '10'),
        'BIRTH ISLAND': ('BirthIsland', 'aurora_ticket', 'OhAuroraTicketTakeYouToBirthIsland', '12')}
HARBORS = {**{f'{i.capitalize()}Island_Harbor': f'{i} ISLAND' for i in ISLES}, 'NavelRock_Harbor': 'NAVEL ROCK', 'BirthIsland_Harbor': 'BIRTH ISLAND'}


def framed(d, fm, n):
    """`fm` with its FRAMES border, as frlg_decomp.padded does it (nothing of the border can be walked on)."""
    from frlg_decomp import FrlgMap
    left, top, right, bottom = FRAMES[n][1]
    lay, one = fm.layout, FRAMES[n][2]
    bw, bh = (lay['border_width'], lay['border_height']) if one is None else (1, 1)
    border = [b | 0xC00 for b in (d.border_blocks(fm) if one is None else [one])]
    w, h = fm.w + left + right, fm.h + top + bottom
    blocks = [fm.block(x, y) if fm.in_bounds(x, y) else border[x % bw + y % bh * bw]
              for y in range(-top, fm.h + bottom) for x in range(-left, fm.w + right)]
    mj = copy.deepcopy(fm.json)
    for key in ('warp_events', 'object_events', 'bg_events', 'coord_events'):
        for e in mj.get(key) or []:
            e['x'] += left
            e['y'] += top
    out = FrlgMap(fm.name, mj, fm.layout, w, h, blocks, fm.pair)
    out.pad = (left, top)
    return out


def place(n):
    """The top-left tile in kanto.json of a framed map's location."""
    (x, y), (left, top, _, _), _ = FRAMES[n]
    return x - left, y - top


def blocked_water(fm, water):
    """The tiles of `water` (its layer) a surfer can't enter: FRLG's rocks in the sea and the border."""
    return [i for i, g in enumerate(water) if g and fm.collision(i % fm.w, i // fm.w)]


def landing(harbor):
    """The warpLocation the ferry lands on in a harbor."""
    return harbor.replace('_', '') + 'Ferry'


def seagallop(a, b):
    """The number of the ship between two ports (field_specials.c GetSeagallopNumber)."""
    ports = {a, b}
    for port, number in (('CINNABAR', '1'), ('VERMILION', '7')):
        if port in ports:
            return number
    if ports & {'ONE ISLAND', 'TWO ISLAND', 'THREE ISLAND'}:
        return '2'
    return {frozenset(('FOUR ISLAND', 'FIVE ISLAND')): '3', frozenset(('SIX ISLAND', 'SEVEN ISLAND')): '5'}.get(frozenset(ports), '6')


# Where the ship sails east to (field_specials.c sSeagallopSailDirectionMatrix): port → a bit for each of `_PORTS`.
_PORTS = ('VERMILION', *(f'{i} ISLAND' for i in ISLES), 'CINNABAR', 'NAVEL ROCK', 'BIRTH ISLAND')
_EAST = dict(zip(_PORTS, (0x6fe, 0x6fc, 0x6f8, 0x6f0, 0x6e0, 0x4c0, 0x400, 0x440, 0x7ff, 0x6e0, 0)))


def crossing(here, to):
    """The ship at sea, from `here` to `to`; it ends in the dark, for a warp to follow."""
    return [sound('ship'), _c('ferry_ride', direction='east' if _EAST[here] >> _PORTS.index(to) & 1 else 'west')]


def ship(name, x, y, **props):
    """The SEAGALLOP at a dock."""
    return (name, 'npc', x, y, 1, 1, {'overworld-texture': 'seagallop', 'facing-direction': 'down', **props})


def _sail(here, to, texts):
    """The trip itself."""
    if to in RARE:
        text = texts[f'VermilionCity_Text_Seagallop{RARE[to][3]}Departing']
    elif here == 'VERMILION':
        text = texts['VermilionCity_Text_Seagallop7Departing']
    else:
        text = texts['Text_AllAboardSeagallopNum'].replace('{STR_VAR_1}', '7' if here in RARE else seagallop(here, to))
    harbor = next((h for h, name in HARBORS.items() if name == to), None)
    where = {'map': 'KantoWorld', 'anchor': FERRY_KANTO} if to == 'VERMILION' else \
        {'map': f'Kanto{harbor.replace("_", "")}', 'anchor': landing(harbor)}
    return [_c('text', text=text), *crossing(here, to), _c('warp_player', **where)]


def _where_to(here, texts, ports):
    """Ask where to, among `ports`, and go."""
    ports = [p for p in ports if p != here]
    return [_c('choose', text=texts['Text_WhereDoYouWantToSail'], choices=','.join(ports), key='ferry_to'),
            *[ifv('ferry_to', p, _sail(here, p, texts)) for p in ports]]


def ferry(here, texts):
    """The sailor of an island's harbor: the TRI-PASS's islands, Vermilion once Bill has gone home, then the RAINBOW PASS's."""
    first = [f'{i} ISLAND' for i in ISLES]
    only = [_c('yes_no', text='Ahoy, there!\nDo you want to sail to VERMILION?', no=[], yes=_sail(here, 'VERMILION', texts))]
    if here in RARE:
        return only
    return [iff('sevii_rainbow_pass', _where_to(here, texts, ['VERMILION', *first]), [
        iff('sevii_detour_finished', _where_to(here, texts, ['VERMILION', *first[:3]]), _where_to(here, texts, first[:3]))])]


def ferry_from_vermilion(texts, otherwise):
    """What the sailor on Vermilion's dock says: the ferry once Bill has shown the way, `otherwise` before."""
    here, first = 'VERMILION', [f'{i} ISLAND' for i in ISLES]

    def board(key, ports):
        return [_c('yes_no', text=texts[f'VermilionCity_Text_{key}'], no=[], yes=_where_to(here, texts, ports))]
    rare = []
    for to, (_, ticket, text, _n) in RARE.items():
        rare.append(ifv('ferry_to', 'none', [has(ticket, [
            _c('yes_no', text=texts[f'VermilionCity_Text_{text}'] + f'\n\nSail to {to}?', no=[],
               yes=[var('ferry_to', to), *_sail(here, to, texts)])])]))
    return [iff('sevii_started', [
        var('ferry_to', 'none'), *rare,
        ifv('ferry_to', 'none', [iff('sevii_rainbow_pass', board('BoardSeagallopRainbowPass', first),
                                     board('BoardSeagallopTriPass', first[:3]))])], otherwise)]


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    def say(key):
        return _c('text', text=texts[key])

    taught, declined = [say('Text_ExplosionTaught')], [say('Text_ExplosionDeclined')]
    spa = f'{SPA}_Text_'
    return {
        **{f'{h}_EventScript_Sailor': ferry(name, texts) for h, name in HARBORS.items()},
        f'{SPA}_EventScript_RockSmashMan': [
            _c('if_flag', key='has_rock_smash', value='true', then=[say(spa + 'ExplainHM06')], **{'else': [
                say(spa + 'UsedThisToMakeEmberSpa'), _c('give_item', item='hm06_rock_smash'),
                _c('text', text='{player} received HM06\nfrom the old man.'),
                _c('set_flag', key='has_rock_smash', value=True), say(spa + 'ExplainHM06')]})],
        f'{EMBER}_EventScript_ExplosionTutor': [
            _c('if_flag', key='tutor_explosion', value='true', then=taught, **{'else': [
                _c('yes_no', text=texts['Text_ExplosionTeach'], no=declined, yes=[
                    _c('yes_no', text='This move can be learned only\nonce. Is that okay?', no=declined, yes=[
                        _c('pokemon_service', service='move_tutor', move='Explosion', flag='tutor_explosion',
                           text=texts['Text_ExplosionWhichMon']),
                        _c('if_flag', key='tutor_explosion', value='true', then=taught, **{'else': declined})])])]})],
    }


def nurse(fm, inside, base):
    """The nurse, her counter and the white-out script, as the shared Pokémon Center has them, and the PC, for the center `base`."""
    at = next(o for o in fm.json['object_events'] if o['graphics_id'].endswith('_NURSE'))
    x, y, name = at['x'], at['y'], f'{base}NurseJoy'
    found = {o['name']: {p['name']: p['value'] for p in o['properties']} for l in inside['layers'] if l['type'] == 'objectgroup'
             for o in l['objects'] if o['name'] in ('PokemonCenterHeal', 'PokemonCenterWhiteOut')}

    def ours(v):
        if isinstance(v, list):
            return [ours(i) for i in v]
        if not isinstance(v, dict):
            return name if v == 'NurseJoySpawn' else v
        v = {k: ours(i) for k, i in v.items()}
        if v.get('propertytype') == 'cmd-yes_no' and 'PokemonCenter' not in base:
            v['value'].pop('pokecenter', None)      # Trainer Tower's heals whatever the Pokémon Centers rule says
        if v.get('propertytype') == 'cmd-set_heal_location':
            v['value'].update(x=x, y=y + 2)
        return v
    pc = next(((i % fm.w, i // fm.w) for i in range(fm.w * fm.h) if fm.behavior(i % fm.w, i // fm.w) == MB_PC), None)
    return [
        (name, 'npc', x, y, 1, 1, {'overworld-texture': 'nurse_joy', 'facing-direction': 'down'}),
        (f'{base}Heal', 'trigger', x, y + 1, 1, 1, ours(copy.deepcopy(found['PokemonCenterHeal']))),
        (f'{base}WhiteOut', 'trigger', 0, 0, 1, 1, ours(copy.deepcopy(found['PokemonCenterWhiteOut']))),
        *([(f'{base}PC', 'pokecenterComputer', *pc, 1, 1, {})] if pc else []),
    ]


def objects(n, fm, texts, inside):
    """[(name, type, x, y, w, h, props)] for map `n`, in `fm`'s tiles; `inside`: the master with the Pokémon Center."""
    px, py = fm.pad
    if n in MAPS and any(o['graphics_id'].endswith('_NURSE') for o in fm.json['object_events']):
        return nurse(fm, inside, NAMES.get(n) or n.replace('_1F', 'F1').replace('_', ''))
    if n in HARBORS:
        return [(landing(n), 'warpLocation', px + 8, py + 5, 1, 1, {'warp-dir': 'up'}), ship(landing(n) + 'Ship', px + 8, py + 9)]
    if n == SPA:
        at = next(e for e in fm.json['coord_events'] if e['script'].endswith('_SpaHeal'))
        return [('EmberSpaHeal', 'trigger', at['x'], at['y'], 1, 1, {
            'trigger': 'enter', 'script-repeatable': True, 'script': [
                _c('heal_party', style='rest'), _c('text', text=texts[f'{SPA}_Text_WaterExquisiteFullyRefreshed'])]})]
    return []


def dock():
    """Where the ferry back lands in Vermilion City, in that map's tiles."""
    return [(FERRY_KANTO, 'warpLocation', 23, 32, 1, 1, {'warp-dir': 'up'})]
