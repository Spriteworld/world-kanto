#!/usr/bin/env python3
"""
What FRLG's people look like: the overworld sprite of each NPC and trainer (`graphics_id` in the decomp's map.json) and
the trainer's battle picture (`trainerPic`, src/data/trainers.h), as our `overworld-texture` and `battle-texture`.

build_kanto_frlg.py sets them when it builds a map. Run this by itself to put them on the people in the masters as they
are, without rebuilding them (hand edits stay; a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_people.py && python3 worlds/_mapbuild/update_maps.py kanto

A person is found by what they say, which is the decomp's own text; those with nothing of theirs to say by the sprite
in their object's name (Route2HouseGbaKid), or in BY_NAME. Someone it can't place keeps what they have, and is listed.
"""
import collections
import json
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent

# Ours, whose texts and names don't tell.
BY_NAME = {
    'MartClerk': 'CLERK', 'NurseJoySpawn': 'NURSE', 'PalletMom': 'MOM', 'PalletWoman': 'WOMAN_1', 'PewterAide': 'SCIENTIST',
    'FuchsiaCitySafariZoneEntranceAttendant': 'WORKER_M', 'PewterCityMuseumF1Tutor': 'SCIENTIST',
    'UndergroundPathNorthEntranceLittleGirl': 'LITTLE_GIRL', 'CinnabarIslandPokemonLabLoungeWoman2': 'WOMAN_2',
    'PokemonTowerRival': 'BLUE', 'SilphCoRival': 'BLUE', 'ChampionRival': 'BLUE', 'FuchsiaCityJumpBootsHiker': 'HIKER',
    'FourIslandDaycareMan': 'OLD_MAN_1', 'ThreeIslandAntiBiker1': 'MAN', 'ThreeIslandAntiBiker2': 'MAN', 'TowerClerk': 'UNION_ROOM_RECEPTIONIST',
    **{f'Route23{b}BadgeGuard': 'POLICEMAN' for b in ('Cascade', 'Thunder', 'Rainbow', 'Soul', 'Marsh', 'Volcano', 'Earth')},
    'Route22NorthEntranceBoulderBadgeGuard': 'POLICEMAN',
}
# Ours, not FRLG's: KOGA's pupils go about as him until they battle (`disguise`, docs/map_building.md).
DISGUISED = {n: 'koga' for n in ('FushsiaGymJuggler1', 'FushsiaGymJuggler2', 'FushsiaGymJuggler3', 'FushsiaGymJuggler4',
                                 'FushsiaGymTamer', 'FushsiaGymPhil')}
# The four battle by a script of their own, without a map trainer's texts.
ELITE_FOUR = ('LORELEI', 'BRUNO', 'AGATHA', 'LANCE')
# The rival's battles are scripts too: the object each is on → his trainer in the decomp (its picture is the same
# for each starter).
RIVAL = {
    'PalletFirstRivalBattle': 'OAKS_LAB', 'Route22RivalEarly': 'ROUTE22_EARLY', 'CeruleanRival': 'CERULEAN',
    'SSAnneRival': 'SS_ANNE', 'PokemonTowerRivalRight': 'POKEMON_TOWER', 'PokemonTowerRivalBelow': 'POKEMON_TOWER',
    'SilphCoRival7F': 'SILPH', 'Route22RivalLate': 'ROUTE22_LATE', 'ChampionsRoomRivalBattle': None,
}


def norm(text):
    return re.sub(r'[^a-z0-9]', '', text.lower())


def strings(v):
    """Every string in a property's value, scripts and all."""
    if isinstance(v, str):
        yield v
    elif isinstance(v, (list, dict)):
        for x in v.values() if isinstance(v, dict) else v:
            yield from strings(x)


class Looks:
    """Who says what in the decomp, and what they look like."""

    def __init__(self, root, scripts, trainers, E):
        self.E, self.trainers = E, trainers
        self.trainer_by_text = collections.defaultdict(set)   # text → {(sprite, trainerPic)}
        self.npc_by_text = collections.defaultdict(set)       # text → {sprite}
        for f in sorted(pathlib.Path(root).glob('data/maps/*/map.json')):
            for e in json.loads(f.read_text()).get('object_events', []):
                gfx, script = e.get('graphics_id', '').removeprefix('OBJ_EVENT_GFX_'), e.get('script', '')
                if gfx not in E.GFX_TEXTURE or script not in scripts.body:
                    continue
                t = scripts.trainer(script)
                if t and t[0] in trainers.info:
                    for i, text in enumerate(t[1:4]):
                        if text:
                            self.trainer_by_text[i, norm(text)].add((gfx, trainers.info[t[0]]['pic']))
                for st in scripts._walk(script):
                    for word in re.split(r'[ ,]+', st):
                        text = norm(scripts.text.get(word, ''))
                        if len(text) > 12:   # "Thank you!" is anyone's
                            self.npc_by_text[text].add(gfx)

    def trainer(self, o, p):
        """{property: value} for a trainer, or None."""
        for who in ELITE_FOUR:
            if o['name'].endswith(who.capitalize()) and o['name'].startswith('PokemonLeague'):
                return self.E.look(who, f'TRAINER_PIC_ELITE_FOUR_{who}')
        votes = collections.Counter(
            look for i, k in enumerate(('text-intro', 'text-defeated', 'text-post-defeat')) if p.get(k)
            for look in self.trainer_by_text.get((i, norm(p[k])), ()))
        best = votes.most_common(2)
        if not best or len(best) > 1 and best[0][1] == best[1][1]:
            return None
        return self.E.look(*best[0][0])

    def npc(self, o, p, camel):
        if o['name'] in BY_NAME:
            return {'overworld-texture': self.E.GFX_TEXTURE[BY_NAME[o['name']]]}
        said = collections.Counter(g for t in {norm(s) for s in strings(list(p.values()))}
                                   for g in self.npc_by_text.get(t, ()))
        if len(said) == 1:
            return {'overworld-texture': self.E.GFX_TEXTURE[next(iter(said))]}
        ends = [g for g in self.E.GFX_TEXTURE if re.search(camel(g) + r'\d*$', o['name'])]
        return {'overworld-texture': self.E.GFX_TEXTURE[max(ends, key=len)]} if ends else None


def put(o, new):
    """Set the textures; a `battle-texture` that only says the same again goes."""
    ps = o['properties']
    if 'battle-texture' not in new:
        ps[:] = [q for q in ps if q['name'] != 'battle-texture']
    for name, value in new.items():
        prop = next((q for q in ps if q['name'] == name), None)
        if prop:
            prop['value'] = value
        else:
            i = next((i for i, q in enumerate(ps) if q['name'] > name), len(ps))
            ps.insert(i, {'name': name, 'type': 'string', 'value': value})


def battles(v):
    """The value of every trainer battle in a script."""
    if isinstance(v, dict):
        if v.get('propertytype') == 'cmd-start_battle' and v['value'].get('type') == 'trainer':
            yield v['value']
        v = list(v.values())
    if isinstance(v, list):
        for x in v:
            yield from battles(x)


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_events as E
    root = B.DEFAULT_DECOMP
    trainers = E.Trainers(root)
    looks = Looks(root, E.Scripts(root), trainers, E)
    for path in sorted({B.DUNGEON_MASTER, B.INSIDE_MASTER, HERE / 'kanto.json'}):
        with open(path, encoding='utf-8', newline='') as f:
            raw = f.read()
        m, unknown, changed = json.loads(raw), [], 0
        for o in (o for l in m['layers'] for o in l.get('objects', [])):
            p = {q['name']: q['value'] for q in o.get('properties', [])}
            if o['name'] in RIVAL:
                const = RIVAL[o['name']]
                info = trainers.info[f'TRAINER_RIVAL_{const}_SQUIRTLE' if const else 'TRAINER_CHAMPION_FIRST_SQUIRTLE']
                for b in battles(o['properties']):
                    b['battle-texture'] = E.battle_texture(info['pic'])
            if o.get('type') not in ('trainer', 'npc') or 'overworld-texture' not in p:
                continue
            new = looks.trainer(o, p) if o['type'] == 'trainer' else looks.npc(o, p, B.camel)
            if new is None:
                unknown.append(f"{o['name']} ({p['overworld-texture']})")
                continue
            if o['name'] in DISGUISED:
                new = {**new, 'disguise': DISGUISED[o['name']]}
            if any(p.get(k) != v for k, v in new.items()):
                changed += 1
            put(o, new)
        text = B.tiled_json.dumps(m, *B.tiled_json.file_layout(path))
        if text != raw:
            with open(path, 'w', encoding='utf-8', newline='') as f:
                f.write(text)
        print(f"{path.name}: {changed} changed; not in the decomp: {', '.join(unknown) or 'nobody'}")


if __name__ == '__main__':
    main()
