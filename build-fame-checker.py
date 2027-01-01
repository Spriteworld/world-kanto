#!/usr/bin/env python3
"""
The FAME CHECKER's people, from pokefirered's src/fame_checker.c, data/text/fame_checker.inc and the `famechecker`
calls of its scripts:

    python3 worlds/kanto/build-fame-checker.py        # from character/, needs ../decomps and the built maps

  worlds/kanto/fame_checker.json   [{ id, name, quote, facts: [{ npc, place, from, text, heard, won }], met, metWon }]

`heard` and `met` are what is said when FireRed unlocks a fact, or shows the person in colour: a part of the text, in
letters and digits only (utilities/fameChecker.js compares them so). `won` are trainers whose defeat does. Facts that nothing on the maps says are listed at the end.
"""
import json
import pathlib
import re

FR = pathlib.Path('../decomps/pokefirered')
OUT = pathlib.Path('worlds/kanto/fame_checker.json')
KEY = 26
# Who FireRed tells by beating them: the trainers' names on our maps → what the win unlocks (facts, or 'met').
WON = {
    'PewterGymBrock': ['brock 1'], 'CeruleanGymMisty': ['misty 1'], 'VermilionGymSurge': ['ltsurge 1'], 'VermilionGymGentleman': ['ltsurge 2'],
    'CeladonGymErika': ['erika 1'], 'FushsiaGymKoga': ['koga 1'], 'SaffronGymSabrina': ['sabrina 2', 'sabrina 3'], 'CinnabarGymBlaine': ['blaine 1'],
    'ViridianGymGiovanni': ['giovanni 3'],
    'PokemonLeagueLoreleisRoomLorelei': ['lorelei met', 'lorelei 0', 'lorelei 1'],
    'PokemonLeagueBrunosRoomBruno': ['bruno met', 'bruno 0', 'bruno 1'],
    'PokemonLeagueAgathasRoomAgatha': ['agatha met', 'agatha 0', 'agatha 4', 'oak 4'],
    'PokemonLeagueLancesRoomLance': ['lance met', 'lance 0', 'lance 1'],
}


def norm(text):
    text = text.replace('{e}', 'e')
    text = re.sub(r'\{[^}]*\}|\\[nlp]', '', text.lower()).replace('é', 'e')
    return re.sub(r'[^a-z0-9]', '', text)


def strings(value):
    if isinstance(value, str):
        try:
            nested = json.loads(value) if value[:1] in '[{' else None
        except ValueError:
            nested = None
        if nested:
            yield from strings(nested)
        else:
            yield value
    elif isinstance(value, dict):
        for v in value.values():
            yield from strings(v)
    elif isinstance(value, list):
        for v in value:
            yield from strings(v)


def said_on_maps():
    """Every string of the built maps' objects, normalised, an object's joined; a script's are inside a string of JSON."""
    out, named = [], []
    for path in list(pathlib.Path('worlds/kanto/maps').rglob('*.json')) + list(pathlib.Path('worlds/_base').glob('maps/**/*.json')):
        for layer in json.loads(path.read_text()).get('layers', []):
            for o in layer.get('objects', []):
                named.append(o)
                out.append(norm(' '.join(strings(o.get('properties', [])))))
    return set(out), {o['name'] for o in named}


TEXTS = {}
for f in sorted((FR / 'data').rglob('*.inc')):
    for m in re.finditer(r'^(\w+)::?[^\n]*\n((?:\s*\.string "[^\n]*\n)+)', f.read_text(), re.M):
        TEXTS[m[1]] = ''.join(re.findall(r'\.string "(.*)"', m[2])).rstrip('$')

source = (FR / 'src/fame_checker.c').read_text()


def table(name):
    body = re.search(re.escape(name) + r'\[[^\]]*\]\s*=\s*\{(.*?)\};', source, re.S)[1]
    return re.findall(r'\b(gFame\w+|OBJ_EVENT_GFX_\w+)', body)


names = table('sFameCheckerNameAndQuotesPointers')
texts, places, froms = table('sFameCheckerFlavorTextPointers'), table('sFlavorTextOriginLocationTexts'), table('sFlavorTextOriginObjectNameTexts')
npcs = table('sFameCheckerArrayNpcGraphicsIds')
ids = re.findall(r'\[FAMECHECKER_(\w+)\]', re.search(r'sTrainerIdxs\[\] = \{(.*?)\};', source, re.S)[1])
strings_c = (FR / 'src/strings.c').read_text()


def pages(text):
    """A text's pages, each a string of lines."""
    text = re.sub(r'\{(?:COLOR|SHADOW|FONT|HIGHLIGHT)[^}]*\}', '', text)
    text = text.replace('{RIVAL}', '{rival}').replace('{PLAYER}', '{player}')
    return [re.sub(r'\\[nl]', '\n', p) for p in text.split('\\p')]


TITLES = {'LTSURGE': 'LT. SURGE', 'MRFUJI': 'MR. FUJI'}
people = []
for i, who in enumerate(ids):
    n = i * 6
    people.append({
        'id': who.lower(), 'name': TITLES.get(who, who),
        'quote': pages(TEXTS[names[len(ids) + i]]),
        'met': [], 'metWon': [],
        'facts': [{'npc': npcs[n + k].replace('OBJ_EVENT_GFX_', '').lower(), 'place': TEXTS[places[n + k]], 'from': TEXTS[froms[n + k]],
                   'text': pages(TEXTS[texts[n + k]]), 'heard': [], 'won': []} for k in range(6)],
    })



def heard(text):
    """The part of a text that tells it from the others on our maps: one no other of FireRed's texts has, if there is any,
    that the fewest objects say. It has no names filled in while the game runs."""
    parts = {}
    for piece in map(norm, re.split(r'\{(?!e\})[^}]*\}', text)):
        if len(piece) < 16:
            continue
        for i in range(max(1, len(piece) - KEY + 1)):
            part = piece[i:i + KEY]
            said = sum(part in o for o in maps)
            if said:
                others = sum(part in t for t in ALL_TEXTS) - 1
                parts.setdefault((others, said), part)
                if (others, said) == (0, 1):
                    return part
    return parts[min(parts)] if parts else None


ALL_TEXTS = {norm(t) for t in TEXTS.values()}
maps, objects = said_on_maps()
missing = []
for f in sorted((FR / 'data').rglob('*.inc')):
    lines = f.read_text().split('\n')
    for i, line in enumerate(lines):
        m = re.search(r'famechecker FAMECHECKER_(\w+), (\w+)', line)
        if not m:
            continue
        a = b = i
        while a and '::' not in lines[a]:
            a -= 1
        if 'Unused' in lines[a]:
            continue
        while b + 1 < len(lines) and '::' not in lines[b + 1]:
            b += 1
        near = [t for *_, t in sorted((abs(j - i), -j, n, t) for j in range(a, b + 1) for n, t in enumerate(re.findall(r'\b(\w*Text_\w+)', lines[j])))]
        key = next((k for t in near if (k := heard(TEXTS.get(t, '')))), None)
        person = people[ids.index(m[1])]
        if not key:
            missing.append(f'{m[1]} {m[2]} {lines[a].rstrip(":")} {near[:2]}')
            continue
        into = person['met'] if 'COLORED' in m[2] else person['facts'][int(m[2])]['heard']
        if key not in into:
            into.append(key)

for trainer, unlocks in WON.items():
    assert trainer in objects, trainer
    for unlock in unlocks:
        who, what = unlock.split()
        person = people[ids.index(who.upper())]
        (person['metWon'] if what == 'met' else person['facts'][int(what)]['won']).append(trainer)

OUT.write_text(json.dumps(people, ensure_ascii=False, indent=1) + '\n')
print(sum(bool(x['heard'] or x['won']) for p in people for x in p['facts']), 'of 96 facts,', sum(bool(p['met'] or p['metWon']) for p in people), 'of 16 people met')
print('\n'.join(m for m in missing if (p := people[ids.index(m.split()[0])]) and
                not (p['metWon'] if 'COLORED' in m else p['facts'][int(m.split()[1])]['won'] or p['facts'][int(m.split()[1])]['heard'])))
