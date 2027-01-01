"""Export every Kanto trainer's team from the built maps into challenge-mode.json.

    python3 worlds/kanto/master/maps/export_challenge_mode.py          (from character)

Trainers already in the file are left as they are, so edits to it survive: only new ones are added, and
trainers that are in the file but no longer on a map are listed. `--fresh` writes it all again from the maps.

Each trainer is under its object name in Tiled, which is also what `trainer_defeated_<name>` uses. A battle a
script starts has no trainer object: it is `<object>/<n>`, the nth trainer battle in that object's script.
A Pokemon without `moves` knows its latest level-up moves. Fields that aren't set on the map are left out.
"""
import json
import re
import sys
from pathlib import Path

WORLD = Path(__file__).resolve().parents[2]
OUT = WORLD / 'challenge-mode.json'


def plain(value):
    """A Tiled value without its {type, propertytype, value} wrappers."""
    if isinstance(value, list):
        return [plain(v) for v in value]
    if isinstance(value, dict):
        if 'value' in value and 'type' in value and set(value) <= {'type', 'propertytype', 'value'}:
            return plain(value['value'])
        return {k: plain(v) for k, v in value.items()}
    return value


def pokemon(team):
    out = []
    for mon in team:
        mon = dict(mon)
        moves = [mon.pop(f'move{i}', None) for i in range(1, 5)]
        entry = {'species': mon.pop('species'), 'level': mon.pop('level'), **mon}
        if any(moves):
            entry['moves'] = [m for m in moves if m]
        out.append(entry)
    return out


def trainer(map_id, props):
    """A trainer object's entry."""
    entry = {
        'map': map_id,
        'name': props['trainer-name'],
        'sprite': props.get('battle-texture') or props['overworld-texture'],
        'ai': props.get('use-ai'),
        'double-partner': props.get('double-partner'),
        'only_if': props.get('only_if'),
        'items': props.get('trainer-items'),
        'pokemon': pokemon(props['trainer-pokemon']),
        'rematches': [{**r, 'pokemon': pokemon(r['pokemon'])} for r in props.get('rematch-teams') or []],
    }
    return {k: v for k, v in entry.items() if v not in (None, '', [])}


def scripted(map_id, cmd):
    """The entry for a `start_battle` command."""
    entry = {
        'map': map_id,
        'name': cmd.get('name'),
        'sprite': cmd.get('battle-texture'),
        'scripted': True,
        'ai': cmd.get('use-ai') or cmd.get('ai'),
        'double': cmd.get('double') or None,
        'party_level': cmd.get('party_level') or None,
        'items': cmd.get('items'),
        'pokemon': pokemon(cmd['team']),
    }
    return {k: v for k, v in entry.items() if v not in (None, '', [])}


def battles(value):
    """Every trainer `start_battle` in a script, in order."""
    if isinstance(value, dict):
        if value.get('cmd') == 'start_battle' and value.get('type') == 'trainer':
            yield value
        for v in value.values():
            yield from battles(v)
    elif isinstance(value, list):
        for v in value:
            yield from battles(v)


def export():
    out = {}
    for path in sorted((WORLD / 'maps').glob('*.json')):
        for layer in json.loads(path.read_text(encoding='utf-8')).get('layers', []):
            for obj in layer.get('objects', []):
                props = {p['name']: plain(p['value']) for p in obj.get('properties', [])}
                if obj.get('type') == 'trainer':
                    assert obj['name'] not in out, obj['name']
                    out[obj['name']] = trainer(path.stem, props)
                for n, cmd in enumerate(battles(props), 1):
                    out[f"{obj['name']}/{n}"] = scripted(path.stem, cmd)
    return out


def dump(data):
    """JSON with each Pokemon, item and condition on a line of its own."""
    text = json.dumps(data, ensure_ascii=False, indent=2)
    # Innermost objects first, then lists of plain values (moves).
    flat = lambda m: re.sub(r'\s*\n\s*', ' ', m.group(0))
    text = re.sub(r'\[[^\[\]{}]*\]', lambda m: flat(m).replace('[ ', '[').replace(' ]', ']'), text)
    return re.sub(r'(?<=\n)( {6,})\{[^{}]*\}', lambda m: m.group(1) + flat(m).strip(), text) + '\n'


def main():
    found = export()
    kept = {} if '--fresh' in sys.argv or not OUT.exists() else json.loads(OUT.read_text(encoding='utf-8'))
    data = {**{k: kept.get(k, v) for k, v in found.items()}, **{k: v for k, v in kept.items() if k not in found}}
    text = dump(data)
    assert json.loads(text) == data
    OUT.write_text(text, encoding='utf-8')
    print(f'{len(data)} trainers, {len([k for k in found if k not in kept])} new')
    for k in kept:
        if k not in found:
            print('  not on a map any more:', k)


if __name__ == '__main__':
    main()
