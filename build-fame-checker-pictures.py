#!/usr/bin/env python3
"""
The pictures of the FAME CHECKER's people (fame_checker.json), from pokefirered's graphics. Run build-fame-checker.py first:

    python3 worlds/kanto/build-fame-checker-pictures.py        # from character/, needs Pillow and ../decomps

  worlds/kanto/fame_checker/people.png     the 16 people's pictures, 64x64 each, in fame_checker.json's order
  worlds/kanto/fame_checker/icons.png      who or what tells the facts, 16x32 each
  worlds/kanto/fame_checker/icons.json     their names, in the picture's order
"""
import json
import os
from PIL import Image

GRAPHICS = '../decomps/pokefirered/graphics'
IN = f'{GRAPHICS}/fame_checker'
OUT = 'worlds/kanto/fame_checker'
# The people whose picture isn't a trainer's (sFameCheckerData's own pictures).
OWN = {'oak': 'prof_oak', 'daisy': 'daisy', 'bill': 'bill', 'mrfuji': 'mr_fuji'}


def cut(path):
    """A sprite's sheet with its first colour see-through."""
    image = Image.open(path)
    pal = image.getpalette()
    out = Image.new('RGBA', image.size)
    out.putdata([(0, 0, 0, 0) if i % 16 == 0 else (*pal[i * 3:i * 3 + 3], 255) for i in image.tobytes()])
    return out


people = json.load(open(f'{OUT}.json'))
os.makedirs(OUT, exist_ok=True)
pictures = Image.new('RGBA', (64 * len(people), 64))
for i, person in enumerate(people):
    who = person['id']
    path = f'{IN}/{OWN[who]}.png' if who in OWN else next(
        p for kind in ('leader', 'elite_four')
        if os.path.exists(p := f'{GRAPHICS}/trainers/front_pics/{kind}_{who.replace("ltsurge", "lt_surge")}_front_pic.png'))
    pictures.paste(cut(path).crop((0, 0, 64, 64)), (64 * i, 0))
pictures.save(f'{OUT}/people.png', optimize=True)

names = sorted({fact['npc'] for person in people for fact in person['facts']})
icons = Image.new('RGBA', (16 * len(names), 32))
for i, name in enumerate(names):
    path = next(p for kind in ('people', 'misc') if os.path.exists(p := f'{GRAPHICS}/object_events/pics/{kind}/{name}.png'))
    icon = cut(path)
    height = icon.height
    icons.paste(icon.crop((0, 0, 16, height)), (16 * i, 32 - height))
icons.save(f'{OUT}/icons.png', optimize=True)
json.dump(names, open(f'{OUT}/icons.json', 'w'))
