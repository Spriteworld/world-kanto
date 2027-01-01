#!/usr/bin/env python3
"""
PROF. OAK's aides, who hand out an item for having owned enough species (data/maps/*/scripts.inc `*_EventScript_Aide`),
and the hidden items only the Itemfinder digs up (`underfoot`).

The aides' scripts ask the Pokédex, so the event importer can't read them; their texts come from the decomp and the
flow is our commands (docs/scriptables.md, the flag `dex_caught`).

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_aides.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

# Each aide's quest (worlds/kanto/quests.js), started when the player says they haven't owned enough species yet, or hasn't.
QUESTS = {'Route2_EastBuilding': 'aide_flash', 'Route10_PokemonCenter_1F': 'aide_everstone',
          'Route11_EastEntrance_2F': 'aide_itemfinder', 'Route15_WestEntrance_2F': 'aide_exp_share',
          'Route16_NorthEntrance_2F': 'aide_amulet_coin'}

# map → (species needed, item, its name, the flag set, the map's five texts)
AIDES = {
    'Route2_EastBuilding': (10, 'hm05_flash', 'HM05', 'has_flash',
                            ('GiveHM05IfSeen10Mons', 'GreatHereYouGo', 'ReceivedHM05FromAide', 'ExplainHM05')),
    'Route10_PokemonCenter_1F': (20, 'everstone', 'EVERSTONE', 'got_everstone_from_aide',
                                 ('GiveEverstoneIfCaught20Mons', 'GreatHereYouGo', 'ReceivedEverstoneFromAide',
                                  'ExplainEverstone')),
    'Route11_EastEntrance_2F': (30, 'itemfinder', 'ITEMFINDER', 'got_itemfinder',
                                ('GiveItemfinderIfCaught30', 'GreatHereYouGo', 'ReceivedItemfinderFromAide',
                                 'ExplainItemfinder')),
    'Route15_WestEntrance_2F': (50, 'exp_share', 'EXP. SHARE', 'got_exp_share_from_aide',
                                ('GiveItemIfCaughtEnough', 'GreatHereYouGo', 'ReceivedItemFromAide', 'ExplainExpShare')),
    'Route16_NorthEntrance_2F': (40, 'amulet_coin', 'AMULET COIN', 'got_amulet_coin_from_aide',
                                 ('GiveAmuletCoinIfCaught40', 'GreatHereYouGo', 'ReceivedAmuletCoinFromAide',
                                  'ExplainAmuletCoin')),
}


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    out = {}
    for m, (need, item, label, flag, names) in AIDES.items():
        def say(name, cmd='text', **more):
            t = texts[name].replace('{STR_VAR_1}', str(need)).replace('{STR_VAR_2}', label)
            return _c(cmd, text=t.replace('{STR_VAR_3}', '{flag:dex_caught}'), **more)
        ask, great, received, explain = (f'{m}_Text_{n}' for n in names)
        give = [say(great), _c('give_item', item=item), say(received), _c('set_flag', key=flag, value=True), say(explain)]
        start = _c('quest_start', quest=QUESTS[m])
        out[f'{m}_EventScript_Aide'] = [
            _c('if_flag', key=flag, value='true', then=[say(explain)], **{'else': [
                say(ask, 'yes_no', no=[say('Aide_Text_GetEnoughMonsComeBackForItem'), start], yes=[
                    _c('if_flag', key='dex_caught', comparison='gte', value=str(need), then=give,
                       **{'else': [say('Aide_Text_HaventCaughtEnoughMonsForItem'), start]})])]})]
    return out


def hidden_item(b):
    """What a hidden item's FRLG bg_event holds, as our item id; no item is Game Corner coins."""
    import frlg_events as E
    return 'coins' if b['item'] == 'ITEM_NONE' else E.item_id(b['item'])


def hidden_props(b, item):
    """A hidden item's properties, from its FRLG bg_event and our item id."""
    p = {'hidden': True, 'invisible': True, 'item': item}  # the games draw nothing
    if (b.get('quantity') or 1) > 1:
        p['quantity'] = b['quantity']
    if b.get('underfoot'):
        p['underfoot'] = True
    return p


def place(scripts_of, maps):
    """Put the people of the FRLG `maps` whose script `scripts_of(texts)` has into the masters."""
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    ours = scripts_of(E.Scripts(B.DEFAULT_DECOMP).text)
    masters = [P.MasterText(B.DUNGEON_MASTER), P.MasterText(B.INSIDE_MASTER)]
    for n in maps:
        fm = d.load_map(n)
        only = {}
        if n in B.VARIANT_EVENTS:  # a center shared by several towns
            _, lname, (dx, dy), variant = B.VARIANT_EVENTS[n]
            m = next(m for m in masters if m.location(lname))
            ox, oy = (a + b for a, b in zip(m.location(lname), (dx, dy)))
            loc, only = lname + variant.capitalize(), {'only_if': B.only_if_variant(variant)['value']}
        else:
            loc = P.loc_name(n)
            m = next(m for m in masters if m.location(loc))
            ox, oy = P.offset(m, loc, fm)
        seen = {}
        for e in fm.json['object_events']:
            script = ours.get(e['script'])
            if script:
                gfx = B.camel(e['graphics_id'][len('OBJ_EVENT_GFX_'):])
                seen[gfx] = seen.get(gfx, 0) + 1
                m.put(loc + gfx + (str(seen[gfx]) if seen[gfx] > 1 else ''), 'npc', ox + e['x'], oy + e['y'], 1, 1,
                      {'overworld-texture': E.GFX_TEXTURE[e['graphics_id'][len('OBJ_EVENT_GFX_'):]], 'script': script,
                       'script-repeatable': True, **only,
                       **E.movement(e['movement_type'].removeprefix('MOVEMENT_TYPE_'),
                                    (e['movement_range_x'], e['movement_range_y']))})
    for m in masters:
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    place(scripts, AIDES)
