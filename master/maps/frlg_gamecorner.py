#!/usr/bin/env python3
"""
Celadon's Game Corner: the COIN CASE (Restaurant), the clerk who sells coins, the gamblers who give some away, the slot
machines, the coins on the floor, the prize counters, and the poster that hides the way into the ROCKET HIDEOUT.

Their texts come from the decomp (data/maps/CeladonCity_{GameCorner,GameCorner_PrizeRoom,Restaurant}) and the flow is
our commands (docs/scriptables.md). The prizes are FireRed's.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_gamecorner.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

CORNER, PRIZES, RESTAURANT = 'CeladonCity_GameCorner', 'CeladonCity_GameCorner_PrizeRoom', 'CeladonCity_Restaurant'
MAPS = (CORNER, PRIZES, RESTAURANT)

# Clerk → what each sells: an item, or a species at a level, and its coins.
COUNTERS = {
    'PrizeClerkMons': '63@9=180, 35@8=500, 147@18=2800, 123@25=5500, 137@26=9999',
    'PrizeClerkTMs': 'tm13_ice_beam=4000, tm23_iron_tail=3500, tm24_thunderbolt=4000, tm30_shadow_ball=4500, '
                     'tm35_flamethrower=4000',
    'PrizeClerkItems': 'smoke_ball=800, miracle_seed=1000, charcoal=1000, mystic_water=1000, yellow_flute=1600',
}

# Who gives coins away: script → (coins, flag, asks, received, has plenty, afterwards).
GAMBLERS = {
    'Fisher': (10, 'got_10_coins_from_gambler', 'DoYouWantToPlay', 'Received10CoinsFromMan', 'DontNeedMyCoins',
               'WinsComeAndGo'),
    'Scientist': (20, 'got_20_coins_from_gambler', 'WantSomeCoins', 'Received20CoinsFromNiceGuy', 'YouHaveLotsOfCoins',
                  'NeedMoreCoinsForMonIWant'),
    'Gentleman': (20, 'got_20_coins_from_gambler_2', 'HereAreSomeCoinsShoo', 'Received20CoinsFromMan',
                  'YouveGotPlentyCoins', 'WatchReelsClosely'),
}

HIDEOUT_FLAG = 'opened_rocket_hideout'
GRUNT = 'CeladonCityGameCornerGrunt1'   # placed by hand
# What hides the stairs until the switch behind the poster is pressed (OnLoad's setmetatile): the wall and floor, on
# the `ground` layer over them. (x, y): (metatile, blocks)
COVER = {
    (15, 2): (0x292, False), (16, 2): (0x292, False), (17, 2): (0x292, False),   # Floor_ShadeFull
    (16, 3): (0x2CF, True), (17, 3): (0x2CF, True),                               # PurpleWall_Floor
}


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def _flag(key, value):
    return {'comparison': 'eq', 'key': key, 'type': 'flag', 'value': [{'type': 'string', 'value': value}]}


def _corner(texts):
    return lambda name: _c('text', text=texts[f'{CORNER}_Text_{name}'])


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    say = _corner(texts)

    def gambler(coins, flag, asks, received, plenty, after):
        give = [_c('give_coins', amount=coins), _c('play_sound', key='item_get'), _c('set_flag', key=flag, value=True),
                say(received)]
        return [_c('if_flag', key=flag, value='true', then=[say(after)], **{'else': [
            say(asks),
            _c('if_has_item', item='coin_case', then=[
                _c('if_coins', amount=9999 - coins, comparison='gt', then=[say(plenty)], **{'else': give}),
            ], **{'else': [say('DontHaveCoinCase')]})]})]

    def rest(name):
        return _c('text', text=texts[f'{RESTAURANT}_Text_{name}'])

    return {
        **{f'{CORNER}_EventScript_{who}': gambler(*g) for who, g in GAMBLERS.items()},
        f'{CORNER}_EventScript_CoinsClerk': [_c('coin_clerk')],
        f'{CORNER}_EventScript_GymGuy': [_c('if_flag', key='has_rainbowbadge', value='true', then=[say('RareMonsForCoins')],
                                            **{'else': [say('GymGuyAdvice')]})],
        **{f'{PRIZES}_EventScript_{who}': [_c('prize_counter', prizes=prizes)] for who, prizes in COUNTERS.items()},
        f'{RESTAURANT}_EventScript_CoinCaseMan': [
            _c('if_flag', key='got_coin_case', value='true', then=[rest('ThoughtIdWinItBack')], **{'else': [
                rest('TakeThisImBusted'), _c('give_item', item='coin_case'), rest('ReceivedCoinCaseFromMan'),
                _c('set_flag', key='got_coin_case', value=True)]})],
    }


# Our own line, not FRLG's: the trainer card has no prints, so the machine at the wall doesn't work.
PRINTER = ("It's a POKéMON PRINTER!\nIt must be ancient technology.\n\n"
           "It doesn't look like it works\nanymore.")


def objects(n, fm, texts):
    """[(name, type, x, y, w, h, props)] of the machines, the poster and what it hides, as frlg_puzzles.objects."""
    if n != CORNER:
        return []
    say, loc = _corner(texts), 'CeladonCityGameCorner'
    px, py = fm.pad
    facing = {'BG_EVENT_PLAYER_FACING_WEST': 'left', 'BG_EVENT_PLAYER_FACING_EAST': 'right'}
    play = [_c('if_has_item', item='coin_case', then=[
        _c('yes_no', text=texts[f'{CORNER}_Text_SlotMachineWantToPlay'], yes=[_c('slot_machine')], no=[]),
    ], **{'else': [say('CoinCaseIsRequired')]})]
    machines = [b for b in fm.json['bg_events'] if '_EventScript_SlotMachine' in b.get('script', '')]
    out = [(f'{loc}Slots{i}', 'trigger', px + b['x'], py + b['y'], 1, 1,
            {'script': [_c('if_facing', direction=facing[b['player_facing_dir']], then=play, **{'else': []})]})
           for i, b in enumerate(machines, 1)]
    out.append((f'{loc}Poster', 'trigger', px + 11, py + 1, 1, 1, {'script': [
        say('SwitchBehindPosterPushIt'),
        _c('if_flag', key=HIDEOUT_FLAG, value='true', then=[], **{'else': [
            _c('play_sound', key='movement_blocked'), _c('set_flag', key=HIDEOUT_FLAG, value=True)]})]}))
    out.append((f'{loc}HiddenStairs', 'rockBarrier', px + 15, py + 2, 3, 2, {'flag': HIDEOUT_FLAG}))
    printer = next(b for b in fm.json['bg_events'] if b.get('script', '').endswith('_PhotoPrinter'))
    out.append((f'{loc}Printer', 'sign', px + printer['x'], py + printer['y'], 1, 1, {'text': PRINTER}))
    return out


def cover(n, cat, fm):
    """[(x, y, gid)] of the tiles over the stairs, for the `ground` layer."""
    import build_kanto_frlg as B
    if n != CORNER:
        return []
    out = []
    for (x, y), (metatile, blocks) in COVER.items():
        want = {'ge_collide': True} if blocks else {}
        gid = cat.get(B.key16(fm.pair.render(metatile, (0, 1), backdrop=True)), want, lambda p, want=want: p == want)
        out.append((fm.pad[0] + x, fm.pad[1] + y, gid))
    return out


def warp_only_if(n, i):
    """The stairs' warp works once they are uncovered."""
    return _flag(HIDEOUT_FLAG, 'true') if (n, i) == (CORNER, 3) else None


def grunt_leaves(texts):
    """What the poster's guard has besides his battle: beaten, he runs off, and isn't there any more."""
    def run(*path):
        return [{**_c('move_npc', character=f'trainer_{GRUNT}', path=list(path), noclip=True), 'propertytype': 'cmd-move_npc'}]
    return {
        'only_if': _flag(f'trainer_defeated_{GRUNT}', 'false'),
        'post-defeat-script': [
            _corner(texts)('GruntPostBattle'),
            _c('if_facing', direction='left',
               then=run('down', 'right', 'right', 'up', 'right', 'right', 'right', 'right'),
               **{'else': run(*['right'] * 6)}),
            _c('remove_npc', name=f'trainer_{GRUNT}')],
    }


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_aides as A
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    A.place(scripts, MAPS)
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    m = P.MasterText(B.INSIDE_MASTER)
    extra = B.ExtraTileset()
    loc, fm = P.loc_name(CORNER), d.load_map(CORNER)
    ox, oy = P.offset(m, loc, fm)
    for name, otype, x, y, w, h, props in objects(CORNER, fm, texts):
        m.put(name, otype, ox + x, oy + y, w, h, props)
    for x, y, gid in cover(CORNER, B.Catalogue(m.data, extra), fm):
        m.tile('ground', ox + x, oy + y, gid)
    m.add_props(f'{loc}Warp3', {'only_if': warp_only_if(CORNER, 3)})
    m.add_props(GRUNT, grunt_leaves(texts))
    coins = [b for b in fm.json['bg_events'] if b['type'] == 'hidden_item']
    for i, b in enumerate(coins, 1):
        n = '' if i == 1 else str(i)
        m.drop(f'{loc}HiddenNone{n}')
        m.put(f'{loc}HiddenCoins{n}', 'item', ox + b['x'], oy + b['y'], 1, 1, A.hidden_props(b, A.hidden_item(b)))
    if extra.added:
        extra.save()
        print(f'{extra.added} tiles added to {B.EXTRA_NAME}')
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
