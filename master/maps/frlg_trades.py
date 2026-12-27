#!/usr/bin/env python3
"""
The nine people of mainland Kanto who trade a Pokémon, the NAME RATER (Lavender Town) and the MOVE DELETER (Fuchsia
City). The MOVE MANIAC is on Two Island, which has no map; he is on the Test map.

Their texts come from the decomp and the flow is our commands (docs/scriptables.md); the Pokémon are FireRed's
(`src/data/ingame_trades.h`). `did_<nickname>_trade` is FRLG's FLAG_DID_<NICKNAME>_TRADE.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_trades.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

# How each kind of trader talks: ask, declined, another species, traded, already traded (data/text/ingame_trade.inc).
CASUAL = tuple(f'Trade_Text_{t}' for t in (
    'LookingForMonWannaTradeForMon', 'AwwOhWell', 'WhatThatsNoMon', 'HeyThanks', 'IsntMyOldMonGreat'))
POLITE = tuple(f'Trade_Text_{t}' for t in (
    'DoYouHaveMonWouldYouTradeForMon', 'WellIfYouDontWantTo', 'ThisIsntMon', 'Thanks', 'HasTradedMonGrownStronger'))
GIRL = tuple(f'Trade_Text_{t}' for t in (
    'DoYouHaveMonWantToTradeForMon', 'ThatsTooBad', 'ThisIsNoMon', 'ThanksYoureAPal', 'HowIsMyOldMon'))
ELYSSA = tuple(f'VermilionCity_House2_Text_{t}' for t in (
    'DoYouHaveMonWantToTradeForMyMon', 'ThatsTooBad', 'ThisIsNoMon', 'ThankYou', 'HowIsMyOldMon'))

# (map, trader, texts, flag, wanted, given, nickname, IVs (HP, Atk, Def, Speed, Sp. Atk, Sp. Def), ability slot, OT ID,
# personality, held item). Dontae's Jynx holds a letter in the games; there is no mail here, so it holds nothing.
TRADES = (
    ('Route2_House', 'Reyley', CASUAL, 'did_mimien_trade', 63, 122, 'MIMIEN', '20,15,17,24,23,22', 0, 1985, 0x9cae, ''),
    ('CeruleanCity_House3', 'Dontae', POLITE, 'did_zynx_trade', 61, 124, 'ZYNX', '18,17,18,22,25,21', 0, 36728,
     0x498a2e1d, ''),
    ('UndergroundPath_NorthEntrance', 'Saige', GIRL, 'did_ms_nido_trade', 32, 29, 'MS. NIDO', '22,18,25,19,15,22', 0,
     63184, 0x4c970b89, 'tiny_mushroom'),
    ('VermilionCity_House2', 'Elyssa', ELYSSA, 'did_ch_ding_trade', 21, 83, "CH'DING", '20,25,21,24,15,20', 0, 8810,
     0x151943d7, 'stick'),
    ('Route11_EastEntrance_2F', 'Turner', CASUAL, 'did_nina_trade', 33, 30, 'NINA', '22,25,18,19,22,15', 0, 13637,
     0x00eeca15, ''),
    ('Route18_EastEntrance_2F', 'Haden', CASUAL, 'did_marc_trade', 55, 108, 'MARC', '24,19,21,15,23,21', 0, 1239,
     0x451308ab, ''),
    ('CinnabarIsland_PokemonLab_Lounge', 'Clifton', POLITE, 'did_esphere_trade', 26, 101, 'ESPHERE',
     '19,16,18,25,25,19', 1, 50298, 0x06341016, ''),
    ('CinnabarIsland_PokemonLab_Lounge', 'Norma', GIRL, 'did_tangeny_trade', 48, 114, 'TANGENY', '22,17,25,16,23,20', 0,
     60042, 0x5c77ecfa, 'stardust'),
    ('CinnabarIsland_PokemonLab_ExperimentRoom', 'Garett', CASUAL, 'did_seelor_trade', 77, 86, 'SEELOR',
     '24,15,22,16,23,22', 0, 9853, 0x482cac89, ''),
)

SERVICES = {
    'LavenderTown_House2_EventScript_NameRater': 'name_rater',
    'FuchsiaCity_House3_EventScript_MoveDeleter': 'move_deleter',
}

MAPS = tuple(dict.fromkeys((*(t[0] for t in TRADES), 'LavenderTown_House2', 'FuchsiaCity_House3')))


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    def trader(name, lines, flag, wants, species, nickname, ivs, ability, ot_id, personality, item):
        asks, declined, wrong, thanks, after = (
            texts[t].replace('{STR_VAR_1}', f'{{species:{wants}}}').replace('{STR_VAR_2}', f'{{species:{species}}}')
            for t in lines)
        no = [_c('text', text=declined)]
        trade = _c('trade_pokemon', slot_var='trade_slot', wants=str(wants), species=str(species), nickname=nickname,
                   **{'from': name.upper()}, tid=ot_id & 0xffff, sid=ot_id >> 16, personality=personality, ivs=ivs,
                   ability=ability, **({'item': item} if item else {}),
                   then=[_c('set_flag', key=flag, value=True), _c('text', text=thanks)],
                   **{'else': [_c('text', text=wrong)]})
        return [_c('if_flag', key=flag, value='true', then=[_c('text', text=after)], **{'else': [
            _c('yes_no', text=asks, no=no, yes=[
                _c('choose_pokemon', text='Which POKéMON will you trade?', var='trade_slot', then=[trade],
                   **{'else': no})])]})]

    return {
        **{f'{m}_EventScript_{name}': trader(name, *rest) for m, name, *rest in TRADES},
        **{script: [_c('pokemon_service', service=service)] for script, service in SERVICES.items()},
    }


if __name__ == '__main__':
    sys.path.insert(0, str(HERE))
    import frlg_aides
    frlg_aides.place(scripts, MAPS)
