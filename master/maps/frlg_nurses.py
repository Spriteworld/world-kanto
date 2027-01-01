#!/usr/bin/env python3
"""Mark the Pokémon Center nurses' question with `pokecenter`, for the game's Pokémon Centers rule (locked, or healing
for a donation: character/docs/scriptables.md, yes_no). Trainer Tower's nurse is no Center's and always heals for free.

    python3 worlds/kanto/master/maps/frlg_nurses.py      # from character/; safe to run again

Then: python3 worlds/_mapbuild/update_maps.py kanto --no-post
"""
import json
import pathlib
import sys

HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(pathlib.Path.cwd() / 'worlds/_mapbuild'))
import tiled_json  # noqa: E402

MASTER = HERE / 'kanto_inside.json'
NURSES = ('PokemonCenterHeal', 'IndigoPlateauPokemonCenterF1Heal', 'OneIslandPokemonCenterF1Heal')


def objects(layers):
    for layer in layers:
        yield from objects(layer.get('layers', []))
        yield from layer.get('objects', [])


def main():
    m = json.loads(MASTER.read_text(encoding='utf-8'))
    done = []
    for o in objects(m['layers']):
        if o['name'] not in NURSES:
            continue
        script = next(p['value'] for p in o['properties'] if p['name'] == 'script')
        ask = next(c for c in script if c['propertytype'] == 'cmd-yes_no')
        ask['value']['pokecenter'] = True
        done.append(o['name'])
        (HERE / 'scripts' / f"{o['name']}.txt").write_text(json.dumps(script, indent=2, ensure_ascii=False), encoding='utf-8')
    assert sorted(done) == sorted(NURSES), done
    tiled_json.write(MASTER, m)
    print('marked', ', '.join(done))


if __name__ == '__main__':
    main()
