#!/usr/bin/env python3
"""
Where FRLG heals the party away from a Pokémon Center: the woman in the S.S. Anne's cabin 6 on 1F, the woman on Silph
Co. 9F, and the purified zone on Pokémon Tower 5F (data/maps/*/scripts.inc). The event importer can't read their scripts.
Mom, Sevii's hot spring and the Trainer Tower have theirs elsewhere.

It works on the masters as they are, after frlg_shared.py; run again it changes nothing:

    python3 worlds/kanto/master/maps/frlg_rests.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
sys.path.insert(0, str(HERE))

import build_kanto_frlg as B  # noqa: E402
import frlg_events as E  # noqa: E402
import frlg_puzzles as P  # noqa: E402
from frlg_gifts import _by_gender, _c, _if, _say, _var  # noqa: E402
from frlg_saffron import FREED  # noqa: E402

REST = _c('heal_party', style='rest')
IN_ZONE = 'in_purified_zone'
# The purified zone's tiles and those around it, as (x, y, width, height).
ZONE = (10, 8, 3, 3)
AROUND = ((9, 8, 1, 3), (10, 11, 3, 1), (13, 8, 1, 3))


def cabin(texts):
    say = _say(texts, 'SSAnne_1F_Room6')
    return [('SSAnneF1Room6Woman2', 'npc', 3, 5, 1, 1, {
        'overworld-texture': 'woman_2', 'facing-direction': 'up', 'script-repeatable': True,
        'only_if': {'type': 'variant', 'value': [{'type': 'string', 'value': 'f1_room6'}]},
        'script': [say('TakeAShortRest', 'yes_no', yes=[REST, say('GladEveryoneIsRefreshed')],
                       no=[_by_gender(say('SorryYouLookLikeMyBrother'), say('SorryYouLookLikeMySister'))])]})]


def silph(texts):
    say = _say(texts, 'SilphCo_9F')
    return [('SilphCoF9Woman2', 'npc', 2, 16, 1, 1, {
        'overworld-texture': 'woman_2', 'facing-direction': 'down', 'script-repeatable': True,
        'script': [_if(FREED, [say('ThankYouSoMuch')], [say('YouShouldTakeQuickNap'), REST, say('DontGiveUp')])]})]


def tower(texts):
    say = _say(texts, 'PokemonTower_5F')
    enter = {'trigger': 'enter', 'script-repeatable': True}
    return [
        ('PokemonTowerF5PurifiedZone', 'trigger', *ZONE, {**enter, 'script': [
            _var(IN_ZONE, 'true', [], [_c('set_var', key=IN_ZONE, value='true'), REST, say('PurifiedZoneMonsFullyHealed')])]}),
        *((f'PokemonTowerF5PurifiedZoneExit{i}', 'trigger', *at, {**enter, 'script': [_c('set_var', key=IN_ZONE, value='false')]})
          for i, at in enumerate(AROUND, 1))]


def main():
    texts = E.Scripts(B.DEFAULT_DECOMP).text
    inside, dungeons = P.MasterText(B.INSIDE_MASTER), P.MasterText(B.DUNGEON_MASTER)
    for m, loc, make in ((dungeons, 'SSAnneF1Cabin', cabin), (inside, 'SilphCoF9', silph), (inside, 'PokemonTowerF5', tower)):
        ox, oy = m.location(loc)
        for name, otype, x, y, w, h, props in make(texts):
            m.put(name, otype, ox + x, oy + y, w, h, props)
    for m in (inside, dungeons):
        print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
