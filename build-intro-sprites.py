#!/usr/bin/env python3
"""
Lays out pokefirered's Oak speech art, and pokeemerald's Brendan and May, for the Kanto intro
(worlds/kanto/intro/*.png, 1x):

    python3 worlds/kanto/build-intro-sprites.py [decomps/pokefirered [decomps/pokeemerald-master]]   # needs Pillow

  background.png     behind the speech, 240x160
  oak.png, rival.png   the people, 64x96
  red.png, leaf.png, brendan.png, may.png   who the player can be: their trainer pictures, which are all one size
                     (the speech's own Red and Leaf are taller), standing where the others do. Brendan and May
                     are in Ruby and Sapphire's clothes, as on the map
  platform.png       what they stand on, 96x32
"""
import os
import struct
import sys
from PIL import Image

HERE = os.path.dirname(os.path.realpath(__file__))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', '..', 'decomps', 'pokefirered')
EMERALD = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', '..', 'decomps', 'pokeemerald-master')
ART = os.path.join(SRC, 'graphics', 'oak_speech')
OUT = os.path.join(HERE, 'intro')
W, H, COLS = 240, 160, 32


def art(name):
    return Image.open(os.path.join(ART, name))


def clear(im):
    """RGBA, colour 0 see-through."""
    im.info['transparency'] = 0
    return im.convert('RGBA')


# The backgrounds' palettes are the 4 rows of bg_tiles.png's.
raw = art('bg_tiles.png').getpalette()
PALS = [tuple(raw[i:i + 3]) for i in range(0, len(raw), 3)]


def tilemap(tiles, name):
    """A 32-wide tilemap over the backdrop colour."""
    px, per_row = tiles.load(), tiles.width // 8
    data = open(os.path.join(ART, name), 'rb').read()
    entries = struct.unpack(f'<{len(data) // 2}H', data)
    out = Image.new('RGB', (W, H), PALS[0])
    dst = out.load()
    for i, e in enumerate(entries):
        x0, y0, t = i % COLS * 8, i // COLS * 8, e & 0x3ff
        if x0 >= W or y0 >= H or t // per_row * 8 >= tiles.height:
            continue
        for y in range(8):
            for x in range(8):
                c = px[t % per_row * 8 + (7 - x if e & 0x400 else x), t // per_row * 8 + (7 - y if e & 0x800 else y)] & 15
                if c:
                    dst[x0 + x, y0 + y] = PALS[(e >> 12) % 4 * 16 + c]
    return out


os.makedirs(OUT, exist_ok=True)
tilemap(art('oak_speech_bg.png'), 'oak_speech_bg.bin').save(os.path.join(OUT, 'background.png'))
for who in ('oak', 'rival'):
    clear(art(os.path.join(who, 'pic.png'))).save(os.path.join(OUT, f'{who}.png'))

for who, game, name in (('red', SRC, 'red_front_pic'), ('leaf', SRC, 'leaf_front_pic'), ('brendan', EMERALD, 'brendan_rs'), ('may', EMERALD, 'may_rs')):
    pic = clear(Image.open(os.path.join(game, 'graphics', 'trainers', 'front_pics', f'{name}.png')))
    person = Image.new('RGBA', (64, 96))
    person.paste(pic, (0, 30))
    person.save(os.path.join(OUT, f'{who}.png'))

sheet = clear(art('platform.png'))
platform = Image.new('RGBA', (96, 32))
for i in range(3):
    platform.paste(sheet.crop((0, i * 32, 32, i * 32 + 32)), (i * 32, 0))
platform.save(os.path.join(OUT, 'platform.png'))
