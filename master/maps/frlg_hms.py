#!/usr/bin/env python3
"""
The people who give the HMs of mainland Kanto: the S.S. Anne's captain (HM01 Cut), the woman on Route 16 (HM02 Fly),
the attendant of the Secret House (HM03 Surf) and the Safari Zone's Warden (HM04 Strength, for his Gold Teeth). HM05
Flash comes from one of Oak's aides (frlg_aides.py); HM06 and HM07 are on the Sevii Islands.

The woman on Route 16 also gives our own SKY CHART (the Fly to Routes rule), with HM02 or the next time she's spoken to.

Their texts come from the decomp and the flow is our commands (docs/scriptables.md). `has_<move>` is FRLG's FLAG_GOT_HM0x.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put them in the masters as they are, without
rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_hms.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAPS = ('SSAnne_CaptainsOffice', 'Route16_House', 'SafariZone_SecretHouse', 'FuchsiaCity_WardensHouse')


def _c(cmd, **value):
    return {'propertytype': f'cmd-{cmd}', 'type': 'class', 'value': {'cmd': cmd, **value}}


def scripts(texts):
    """{FRLG script: our `script`}, from the decomp's `texts` (frlg_events.Scripts.text)."""
    def say(m, name):
        return _c('text', text=texts[f'{m}_Text_{name}'])

    def giver(m, flag, item, before, received, explain, after=None, otherwise=None):
        """Once `flag` is set, `after`; until then `before`, the item, and `explain`."""
        give = [*(say(m, t) for t in before), _c('give_item', item=item), say(m, received),
                _c('set_flag', key=flag, value=True), *([say(m, explain)] if explain else [])]
        return [_c('if_flag', key=flag, value='true', then=[say(m, after or explain)],
                   **{'else': otherwise(give) if otherwise else give})]

    def with_sky_chart(script):
        """The HM02 `script`, giving the SKY CHART too: right after the HM, or later to who has only that."""
        value = script[0]['value']
        gift = [_c('text', text='Oh, and take this, too.\nIt shows where the winds are kind.'),
                _c('give_item', item='sky_chart'),
                _c('text', text='{player} received a SKY CHART\nfrom the girl.'),
                _c('set_flag', key='got_sky_chart', value=True),
                _c('text', text='With it, FLY can set you down\non the routes you have walked,\n\nnot only in the towns.')]
        value['else'] = value['else'] + gift
        value['then'] = [_c('if_flag', key='got_sky_chart', value='true', then=value['then'], **{'else': gift})]
        return script

    warden = 'FuchsiaCity_WardensHouse'

    def for_the_teeth(give):
        return [_c('if_has_item', item='gold_teeth', then=[
            say(warden, 'GaveGoldTeethToWarden'), _c('remove_item', item='gold_teeth'),
            say(warden, 'WardenPoppedInHisTeeth'),
            _c('if_flag', key='player_gender', value='female', then=[say(warden, 'ThanksLassieGiveYouSomething')],
               **{'else': [say(warden, 'ThanksSonGiveYouSomething')]}), *give],
            **{'else': [_c('yes_no', text=texts[f'{warden}_Text_HifFuffHefifoo'],
                           yes=[say(warden, 'AhHowheeHoHoo')], no=[say(warden, 'HeOhayHeHaHoo')])]})]

    return {
        'SSAnne_CaptainsOffice_EventScript_Captain': giver(
            'SSAnne_CaptainsOffice', 'has_cut', 'hm01_cut',
            ('CaptainIFeelSeasick', 'RubbedCaptainsBack', 'ThankYouHaveHMForCut'),
            'ObtainedHM01FromCaptain', 'ExplainCut', after='SSAnneWillSetSailSoon'),
        'Route16_House_EventScript_Woman': with_sky_chart(giver(
            'Route16_House', 'has_fly', 'hm02_fly', ('FoundMySecretRetreat',), 'ReceivedHM02FromGirl', 'ExplainHM02')),
        'SafariZone_SecretHouse_EventScript_Attendant': giver(
            'SafariZone_SecretHouse', 'has_surf', 'hm03_surf', ('CongratsYouveWon',),
            'ReceivedHM03FromAttendant', 'ExplainSurf'),
        'FuchsiaCity_WardensHouse_EventScript_Warden': giver(
            warden, 'has_strength', 'hm04_strength', (), 'ReceivedHM04FromWarden', None, after='ExplainStrength',
            otherwise=for_the_teeth),
    }


if __name__ == '__main__':
    sys.path.insert(0, str(HERE))
    import frlg_aides
    frlg_aides.place(scripts, MAPS)
