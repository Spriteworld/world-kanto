#!/usr/bin/env python3
"""
FRLG's Route 5 Day Care man, who raises one Pokémon (Route5_PokemonDayCare_EventScript_DaycareMan).

His script is all specials, so the event importer can't read it; he runs our `daycare` command instead
(docs/scriptables.md). The couple on Four Island, who breed two, are in
frlg_sevii_south.py.

build_kanto_frlg.py uses this when it builds a map. Run it by itself to put him in the master as it is, without
rebuilding it (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_daycare.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

MAP = 'Route5_PokemonDayCare'
# FRLG script → our `script`
SCRIPTS = {
    MAP + '_EventScript_DaycareMan': [
        {'propertytype': 'cmd-daycare', 'type': 'class', 'value': {'cmd': 'daycare', 'id': 'route5', 'keeper': 'solo'}}],
}


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    import frlg_events as E
    import frlg_puzzles as P
    fm = F.Decomp(str(B.DEFAULT_DECOMP)).load_map(MAP)
    loc = P.loc_name(MAP)
    m = P.MasterText(B.INSIDE_MASTER)
    ox, oy = P.offset(m, loc, fm)
    for e in fm.json['object_events']:
        script = SCRIPTS.get(e['script'])
        if script:
            gfx = e['graphics_id'][len('OBJ_EVENT_GFX_'):]
            m.put(loc + B.camel(gfx), 'npc', ox + e['x'], oy + e['y'], 1, 1,
                  {'overworld-texture': E.GFX_TEXTURE[gfx], 'script': script, 'script-repeatable': True,
                   **E.movement(e['movement_type'].removeprefix('MOVEMENT_TYPE_'),
                                 (e['movement_range_x'], e['movement_range_y']))})
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
