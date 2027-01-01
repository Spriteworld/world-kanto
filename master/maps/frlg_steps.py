#!/usr/bin/env python3
"""What feet and wheels do to the ground: FireRed's sand, and the effects drawn on it.

- `sw_sand` on the tiles drawn where FRLG's metatile behaviour is MB_SAND (0x21) or MB_SAND_CAVE (0x2B). The game
  leaves footprints and tyre tracks on them (character's src/objects/interactables/tracks.js).
- worlds/_base/tileset/step_effects.png: footprints, tyre tracks, landing dust, landing on tall grass, the jump
  shadow, the splash of a jump into water. One 32x32 cell each, drawn at the tile's corner; the order is FRAMES' (src/utilities/stepFx.js).

The builds never look at `sw_sand` (build_kanto_frlg.py's rel_props), and tiles they add to frlg_extra don't have it: run
this again after build_kanto_frlg.py.

    python3 worlds/kanto/master/maps/frlg_steps.py && python3 worlds/_mapbuild/update_maps.py kanto
"""
import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
TS = 32

# The yellow sand's autotiles, and Mt. Moon's and Victory Road's cave sand.
SAND = {
    'gen3_outside': [32, 33, 34, 48, 49, 50, 64, 65, 66, 67, 68, 83, 84],
    'caves': [282, 292, 294],
    'frlg_extra': [379, 380],
}


def tag(path, ids):
    """Add `sw_sand` to tiles of a tileset, keeping the file's own layout. Every tile has a properties list."""
    with open(path, newline='') as f:
        text = old = f.read()
    for i in ids:
        m = re.search(rf'"id": ?{i},\s*"properties": ?\[(.*?\}})\s*\]', text, re.S)
        if not m:
            sys.exit(f'{path.name}: tile {i} has no properties')
        if '"sw_sand"' in m[1]:
            continue
        new = re.search(r'\s*\{[^{]*$', m[1])[0]      # a copy of its last property
        new = re.sub(r'("name": ?)"[^"]*"', r'\1"sw_sand"', new)
        new = re.sub(r'("value": ?)\w+', r'\1true', new)
        at = m.end(1)
        text = text[:at] + ',' + new + text[at:]
    if text != old:
        with open(path, 'w', newline='') as f:
            f.write(text)
    print(path.name, 'written' if text != old else 'unchanged')


def sheet(d, out):
    from PIL import Image
    src = d.root / 'graphics/field_effects'

    def palette(name):
        rows = (src / f'palettes/{name}.pal').read_text().split('\n')[3:19]
        return [tuple(int(v) for v in r.split()) for r in rows]

    general0, general1 = palette('general_0'), palette('general_1')
    # (picture, frame height, frames as columns, palette, where the frame goes in the 16x16 tile)
    parts = [('sand_footprints', 16, 1, general0, 0), ('bike_tire_tracks', 16, 2, general0, 0),
             ('ground_impact_dust', 8, 1, general0, 8), ('jump_tall_grass', 8, 1, general1, 8),
             ('shadow_medium', 8, 1, [(0, 0, 0)] * 16, 8),
             ('jump_big_splash', 16, 1, general0, 0)]
    cells = []
    for name, h, cols, pal, dy in parts:
        with Image.open(src / f'pics/{name}.png') as im:
            for i in range(im.height // h * cols):
                cell = Image.new('RGBA', (16, 16))
                for y in range(h):
                    for x in range(16):
                        c = im.getpixel((i % cols * 16 + x, i // cols * h + y)) & 15
                        if c:
                            cell.putpixel((x, dy + y), pal[c] + (255,))
                cells.append(cell.resize((TS, TS), 0))
    img = Image.new('RGBA', (TS * len(cells), TS))
    for i, c in enumerate(cells):
        img.paste(c, (i * TS, 0))
    img.save(out)
    print(out.name, len(cells), 'frames')



def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    for name, ids in SAND.items():
        tag(B.lib.resolve_tileset_json(name), ids)
    decomp, tilesets = F.Decomp(str(B.DEFAULT_DECOMP)), B.lib.resolve_tileset_json('caves').parent
    sheet(decomp, tilesets / 'step_effects.png')


if __name__ == '__main__':
    main()
