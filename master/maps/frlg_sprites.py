#!/usr/bin/env python3
"""
FRLG's things that stand on a map as object events but have no walking frames, as our character sheets (4×4 cells,
every cell the same picture, at the maps' 2x): the RUBY, the SAPPHIRE, BIRTH ISLAND's stone in each of its colours, Lorelei's
LAPRAS doll and the SEAGALLOP. The pictures and colours are the decomp's own.

    python3 worlds/kanto/master/maps/frlg_sprites.py      # → worlds/_base/characters/sprites/
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent
SCALE = 2
STONE_COLOURS = 11  # field_specials/deoxys_rock_<n>.pal; 0 is the picture's own
# name -> (picture, cell size, the empty rows under it: None for as many as under an item ball)
SPRITES = {
    'ruby': ('ruby', (32, 48), None),
    'sapphire': ('sapphire', (32, 48), None),
    'birth_island_stone': ('birth_island_stone', (32, 48), 0),
    'lapras_doll': ('lapras_doll', (64, 64), 2),
    'seagallop': ('seagallop', (128, 128), 0),
}


def stone_colours(path):
    """The three colours of a deoxys_rock palette (its first is the see-through one)."""
    return [tuple(int(v) for v in line.split()) for line in path.read_text().split('\n')[4:7]]


def main():
    sys.path.insert(0, str(HERE))
    from PIL import Image
    import build_kanto_frlg as B
    graphics = pathlib.Path(str(B.DEFAULT_DECOMP)) / 'graphics'
    out = pathlib.Path('worlds/_base/characters/sprites')
    assert out.is_dir(), 'run this from character/'
    ball = 48 - Image.open(out / 'pokeball.png').convert('RGBA').crop((0, 0, 32, 48)).getbbox()[3]

    def sheet(name, im, cell, under):
        back = im.getpixel((0, 0))
        rgba = im.convert('RGBA')
        rgba.putdata([(0, 0, 0, 0) if p == back else c for p, c in zip(im.getdata(), rgba.getdata())])
        rgba = rgba.crop(rgba.getbbox())
        rgba = rgba.resize((rgba.width * SCALE, rgba.height * SCALE), Image.NEAREST)
        (w, h), under = cell, ball if under is None else under
        assert rgba.width <= w and rgba.height + under <= h, (name, rgba.size, cell)
        made = Image.new('RGBA', (w * 4, h * 4))
        for i in range(16):
            made.paste(rgba, (i % 4 * w + (w - rgba.width) // 2, i // 4 * h + h - under - rgba.height))
        made.save(out / f'{name}.png')
        print(name, rgba.size, 'in', cell)

    for name, (pic, cell, under) in SPRITES.items():
        im = Image.open(graphics / 'object_events' / 'pics' / 'misc' / f'{pic}.png')
        sheet(name, im, cell, under)
        if name == 'birth_island_stone':
            for n in range(1, STONE_COLOURS):
                pal = im.getpalette()
                for i, colour in enumerate(stone_colours(graphics / 'field_specials' / f'deoxys_rock_{n}.pal'), 1):
                    pal[i * 3:i * 3 + 3] = colour
                im.putpalette(pal)
                sheet(f'{name}_{n}', im, cell, under)


if __name__ == '__main__':
    main()
