#!/usr/bin/env python3
"""
FRLG's Cycling Road, and the Bicycle it needs:

- Route 17's slope (metatile behaviours MB_CYCLING_ROAD_PULL_DOWN and _GRASS), as `bikeSlope` rectangles.
- The road side of its two gates puts the player on the bike (`cycling_road` on the warpLocation), as Route16_OnTransition
  and Route18_OnTransition do.
- The guards who turn back anyone without a BICYCLE (Route16_NorthEntrance_1F and Route18_EastEntrance_1F).
- The Fan Club's chairman in Vermilion, who gives the BIKE VOUCHER, and the clerk in Cerulean's Bike Shop, who swaps it.

The texts come from the decomp and the flow is our commands (docs/scriptables.md).

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_cycling.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

PULL_DOWN = {0xD0, 0xD1}
SLOPES = ('Route17',)

# The outdoor arrivals on the road's side of each gate.
ROAD_SIDE = {'Route16NorthEntranceF1W2Out', 'Route18EastEntranceF1W0Out'}

# gate → (the column of triggers, their rows from the counter down, the guard's texts)
GATES = {
    'Route16_NorthEntrance_1F': (6, range(10, 15), ('ExcuseMeWaitUp', 'NoPedestriansOnCyclingRoad')),
    'Route18_EastEntrance_1F': (6, range(4, 9), ('ExcuseMe', 'NeedBicycleForCyclingRoad')),
}

MAPS = ('VermilionCity_PokemonFanClub', 'CeruleanCity_BikeShop')


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    def say(m, name):
        return _c('text', text=texts[f'{m}_Text_{name}'])

    club, shop = MAPS
    return {
        f'{club}_EventScript_Chairman': [_c('if_flag', key='got_bike_voucher', value='true', then=[
            say(club, 'DidntComeToSeeAboutMonsAgain')], **{'else': [
                _c('yes_no', text=texts[f'{club}_Text_DidYouComeToHearAboutMyMons'],
                   no=[say(club, 'ComeBackToHearStory')],
                   yes=[say(club, 'ChairmansStory'), _c('set_flag', key='got_bike_voucher', value=True),
                        _c('give_item', item='bike_voucher'), say(club, 'ReceivedBikeVoucherFromChairman'),
                        say(club, 'ExplainBikeVoucher')])]})],
        # FRLG's clerk never looks at the player's money: ¥1,000,000 is more than anyone can carry.
        f'{shop}_EventScript_Clerk': [_c('if_has_item', item='bicycle', then=[
            say(shop, 'HowDoYouLikeNewBicycle')], **{'else': [_c('if_has_item', item='bike_voucher', then=[
                say(shop, 'OhBikeVoucherHereYouGo'), _c('remove_item', item='bike_voucher'),
                _c('give_item', item='bicycle'), say(shop, 'ExchangedVoucherForBicycle'),
                say(shop, 'ThankYouComeAgain')], **{'else': [
                    _c('show_money'),
                    _c('yes_no', text=texts[f'{shop}_Text_WelcomeToBikeShop'] + '\n\nBICYCLE  ¥1,000,000\nWould you like it?',
                       yes=[say(shop, 'SorryYouCantAffordIt'), say(shop, 'ThankYouComeAgain')],
                       no=[say(shop, 'ThankYouComeAgain')])]})]})],
        f'{shop}_EventScript_Youngster': [_c('if_has_item', item='bicycle', then=[say(shop, 'WowYourBikeIsCool')],
                                             **{'else': [say(shop, 'BikesCoolButExpensive')]})],
    }


def objects(n, fm, texts):
    """[(name, type, x, y, w, h, props)] of the guard's triggers in gate `n`, in `fm`'s tiles, as frlg_puzzles.objects
    has them: stopped, up to the counter, told, and back a step the way the player came."""
    if n not in GATES:
        return []
    import frlg_puzzles as P
    column, rows, (wait, no) = GATES[n]
    px, py = fm.pad
    top = rows[0]

    def script(y):
        return [
            _c('text', text=texts[f'{n}_Text_{wait}']),
            {**_c('look', direction='up', target='player'), 'propertytype': 'cmd-look-npc'},
            _c('wait', duration=333),
            *([_c('move_player', x=column, y=top)] if y != top else []),
            _c('text', text=texts[f'{n}_Text_{no}']),
            _c('move_player', x=column + 1, y=top),
        ]
    walker = {'comparison': 'eq', 'key': 'has_item:bicycle', 'type': 'flag', 'value': [{'type': 'string', 'value': 'false'}]}
    return [(f'{P.loc_name(n)}NeedBike{i}', 'trigger', px + column, py + y, 1, 1,
             {'trigger': 'enter', 'only_if': walker, 'script': script(y)}) for i, y in enumerate(rows, 1)]


def slopes(n, fm):
    """[(name, type, x, y, w, h, props)] of outdoor map `n`'s slope, in its own tiles."""
    if n not in SLOPES:
        return []
    import frlg_puzzles as P
    cells = [(x, y) for y in range(fm.h) for x in range(fm.w) if fm.behavior(x, y) in PULL_DOWN]
    return [(f'{n}Slope{i}', 'bikeSlope', *r, {}) for i, r in enumerate(P._rects(cells), 1)]


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_aides
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    inside, outdoor = P.MasterText(B.INSIDE_MASTER), P.MasterText(B.OUTDOOR_MASTER)
    for n in GATES:
        fm = d.load_map(n)
        ox, oy = P.offset(inside, P.loc_name(n), fm)
        for name, otype, x, y, w, h, props in objects(n, fm, texts):
            inside.put(name, otype, ox + x, oy + y, w, h, props)
    where = B.Outdoor(d, outdoor.data)
    for n in SLOPES:
        ox, oy = where.offset(n)
        for name, otype, x, y, w, h, props in slopes(n, d.load_map(n)):
            outdoor.put(name, otype, ox + x, oy + y, w, h, props)
    for l in outdoor.data['layers']:
        for o in l.get('objects', []):
            if o['name'] in ROAD_SIDE:
                props = {p['name']: p['value'] for p in o['properties'] if p['name'] != B.GEN}
                outdoor.put(o['name'], o['type'], int(o['x']) // B.TS, int(o['y']) // B.TS, 1, 1,
                            {'cycling_road': True, **props})
    for m in (inside, outdoor):
        print(m.path.name, 'written' if m.save() else 'unchanged')
    frlg_aides.place(scripts, MAPS)


if __name__ == '__main__':
    main()
