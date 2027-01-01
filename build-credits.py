#!/usr/bin/env python3
"""
The credits (scenes/misc/CreditsScene.js), from pokefirered's src/credits.c:

    python3 worlds/kanto/build-credits.py        # from character/, needs Pillow and ../decomps

  credits/credits.json   what is shown, in order, and for how many frames; the staff; each map's start and way
  credits/maps/*.png     the strip of our own map each scene scrolls over, 1x (drawn from master/maps/kanto.json)
  _base/ui/credits/*.png the art: the runner and the rival (6 frames of 64x64), the ground (8 of 64x32), the starters'
                         growing pictures, their ball backdrops, the white circle, the copyright page and THE END
"""
import json
import os
import re
import struct
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.join(HERE, '..', 'world-base')
DECOMP = os.path.join(HERE, '..', '..', 'decomps', 'pokefirered')
GRAPHICS = os.path.join(DECOMP, 'graphics', 'credits')
UI = os.path.join(BASE, 'ui', 'credits')
MAPS = os.path.join(HERE, 'credits', 'maps')
CLEAR = (0, 0, 0, 0)
SCREEN = (240, 160)
FADES = 34      # frames a page takes besides its own: it fades out and in
FLIPS = 0x20000000 | 0x40000000 | 0x80000000
LAYERS = ('water', 'floor', 'subground', 'ground', 'middle', 'top')


# ─── The script ─────────────────────────────────────────────────────────────

def strings():
    src = open(os.path.join(DECOMP, 'src', 'strings.c'), encoding='utf-8').read()
    found = re.findall(r'const u8 (g(?:Credits)?String_\w+)\[\] = _\("(.*?)"\);', src)
    return {name: re.sub(r'\{[^}]*\}', '', text).replace('\\n', '\n') for name, text in found}


def script(src, text):
    names = re.findall(r'^    CREDITS_STRING_(\w+)', src, re.M)
    rows = re.findall(r'^    \{ (g\w+), (g\w+), (?:TRUE|FALSE)', src, re.M)
    pages = {n: (text[a], text[b]) for n, (a, b) in zip(names, rows)}
    out = []
    body = src[src.index('sCreditsScript[] = {'):]
    for kind, what, _, frames in re.findall(r'^    CREDITS_(\w+)\((\w+)(, (\d+))?\)', body[:body.index('};')], re.M):
        frames = int(frames or 0)
        if kind == 'PRINT':
            title, people = pages[what]
            out.append({'page': [title, people], 'frames': frames})
        elif kind in ('MAP', 'MAPNEXT'):
            out.append({'map': what.lower(), 'frames': frames})
        elif kind == 'MON':
            out.append({'mon': what.lower()})
        elif kind == 'THEENDGFX':
            out.append({'end': 'copyright' if what == 'ALLRIGHTSRESERVED' else 'the_end', 'frames': frames})
        else:
            out.append({'wait': int(what)})
    return out


def places(src):
    """Each map's camera square and the way it scrolls."""
    found = re.findall(r'LOADMAP\(MAP_(\w+), (\d+), (\d+), 1\),\s*CREDITSOVWLDSCROLL\((-?\d), (-?\d)', src)
    return {name.lower(): tuple(map(int, rest)) for name, *rest in found}


# ─── The maps ───────────────────────────────────────────────────────────────

class World:
    def __init__(self):
        path = os.path.join(HERE, 'master', 'maps')
        self.map = json.load(open(os.path.join(path, 'kanto.json'), encoding='utf-8'))
        self.layers = {l['name']: l['data'] for l in self.map['layers'] if l['type'] == 'tilelayer'}
        self.sets = []
        for ts in self.map['tilesets']:
            source = os.path.join(BASE, 'tileset', os.path.basename(ts['source']))
            data = json.load(open(source, encoding='utf-8'))
            picture = Image.open(os.path.join(os.path.dirname(source), data['image'])).convert('RGBA')
            self.sets.append((ts['firstgid'], data['columns'], picture))
        self.offsets = {}
        self.read(json.load(open(os.path.join(path, 'offsets.json'))))

    def read(self, node):
        if isinstance(node, list):
            for n in node:
                self.read(n)
        elif isinstance(node, dict):
            for key, value in node.items():
                if isinstance(value, list) and value and value[0] == 'outdoor':
                    self.offsets[key.replace('_', '').lower()] = value[1]
                else:
                    self.read(value)

    def tile(self, gid):
        flat = gid & ~FLIPS
        first, columns, picture = [s for s in self.sets if s[0] <= flat][-1]
        n = flat - first
        out = picture.crop((n % columns * 32, n // columns * 32, n % columns * 32 + 32, n // columns * 32 + 32))
        if gid & 0x80000000:
            out = out.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        if gid & 0x40000000:
            out = out.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        return out

    def draw(self, x, y, w, h):
        """The squares from (x, y), at half their size: 16 px a square."""
        out = Image.new('RGBA', (w * 32, h * 32), (0, 0, 0, 255))
        for name in LAYERS:
            data = self.layers[name]
            for ty in range(h):
                for tx in range(w):
                    mx, my = x + tx, y + ty
                    if 0 <= mx < self.map['width'] and 0 <= my < self.map['height']:
                        gid = data[my * self.map['width'] + mx]
                        if gid:
                            out.alpha_composite(self.tile(gid), (tx * 32, ty * 32))
        return out.resize((w * 16, h * 16), Image.Resampling.NEAREST).convert('RGB')


def strips(rows, where):
    """Draws the strip each map scrolls over, one pixel every second frame, and says how to go over it."""
    world, out = World(), {}
    for i, row in enumerate(rows):
        if 'map' not in row:
            continue
        frames = row['frames']
        for page in rows[i + 1:]:
            if 'page' not in page:
                break
            frames += page['frames'] + FADES
        name = row['map']
        x, y, dx, dy = where[name]
        ox, oy = ROUTE21 if name == 'route21_north' else world.offsets[name.replace('_', '')]
        far = frames // 2 + 1
        # The screen's left top: its middle square is the camera's.
        left, top = (ox + x) * 16 - 112, (oy + y) * 16 - 72
        x0, y0 = left + min(0, dx * far), top + min(0, dy * far)
        w, h = SCREEN[0] + abs(dx) * far, SCREEN[1] + abs(dy) * far
        tx, ty = x0 // 16, y0 // 16
        picture = world.draw(tx, ty, (x0 + w - 1) // 16 - tx + 1, (y0 + h - 1) // 16 - ty + 1)
        picture = picture.crop((x0 - tx * 16, y0 - ty * 16, x0 - tx * 16 + w, y0 - ty * 16 + h))
        picture.quantize(256).save(os.path.join(MAPS, f'{name}.png'), optimize=True)
        out[name] = {'from': [left - x0, top - y0], 'way': [dx, dy]}
        print(name, picture.size)
    return out


# ─── The art ────────────────────────────────────────────────────────────────

def colours(path):
    lines = open(os.path.join(GRAPHICS, path)).read().split('\n')[3:]
    return [tuple(map(int, line.split())) + (255,) for line in lines if line.strip()]


def own(name, clear=True):
    """A picture in its own colours, colour 0 see-through."""
    p = Image.open(os.path.join(GRAPHICS, f'{name}.png'))
    pal = p.getpalette()
    out = Image.new('RGBA', p.size)
    out.putdata([CLEAR if clear and i % 16 == 0 else tuple(pal[i * 3:i * 3 + 3]) + (255,) for i in p.getdata()])
    return out


def mapped(tiles, tilemap, pal=None, wide=32):
    """A tile map drawn on the screen (text maps: 2 bytes a tile, `pal` for the banks or the picture's own)."""
    p = Image.open(os.path.join(GRAPHICS, f'{tiles}.png'))
    src, across = p.load(), p.width // 8
    pal = pal or [tuple(p.getpalette()[i * 3:i * 3 + 3]) + (255,) for i in range(len(p.getpalette()) // 3)]
    raw = open(os.path.join(GRAPHICS, f'{tilemap}.bin'), 'rb').read()
    entries = struct.unpack(f'<{len(raw) // 2}H', raw)
    out = Image.new('RGBA', SCREEN)
    px = out.load()
    for y in range(SCREEN[1]):
        for x in range(SCREEN[0]):
            n = y // 8 * wide + x // 8
            if n >= len(entries):
                continue
            e = entries[n]
            t, tx, ty = e & 0x3ff, x % 8, y % 8
            if t >= across * (p.height // 8):
                continue
            i = src[t % across * 8 + (7 - tx if e & 0x400 else tx), t // across * 8 + (7 - ty if e & 0x800 else ty)] % 16
            px[x, y] = pal[i]
    return out


def art():
    for name in ('player_male', 'player_female', 'rival', 'ground_grass', 'ground_dirt', 'ground_city',
                 *[f'{m}_{n}' for m in ('charizard', 'venusaur', 'blastoise', 'pikachu') for n in (1, 2)]):
        own(name).save(os.path.join(UI, f'{name}.png'), optimize=True)
    for mon in ('charizard', 'venusaur', 'blastoise', 'pikachu'):
        mapped('pokeball', 'pokeball', colours(f'pokeball_{mon}.pal')).save(os.path.join(UI, f'ball_{mon}.png'), optimize=True)
    for name in ('copyright', 'the_end'):
        mapped(name, name).save(os.path.join(UI, f'{name}.png'), optimize=True)


ROUTE21 = None
if __name__ == '__main__':
    os.makedirs(MAPS, exist_ok=True)
    os.makedirs(UI, exist_ok=True)
    source = open(os.path.join(DECOMP, 'src', 'credits.c'), encoding='utf-8').read()
    text = strings()
    rows = script(source, text)
    # Route 21 is one map here: its north end is right under Pallet Town.
    pallet = World().offsets['pallettown']
    ROUTE21 = (pallet[0], pallet[1] + 20)
    credits = {'title': text['gString_PokemonFireRed_Staff'], 'script': rows, 'maps': strips(rows, places(source))}
    with open(os.path.join(HERE, 'credits', 'credits.json'), 'w', encoding='utf-8') as f:
        json.dump(credits, f, ensure_ascii=False, indent=1)
    art()
