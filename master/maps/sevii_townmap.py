#!/usr/bin/env python3
"""
The Town Map's ISLANDS page: the Sevii Islands on one map, drawn like Kanto's.

The outdoor master packs the islands wherever there was room. This lifts each one out whole (ISLES), sets them out on
a page of sea much as they lie in FRLG (One, Two and Three Island in the north, then Four and Five, then Six and
Seven), and has worlds/_mapbuild/townmap.py draw that page, so the land, coasts, roads, towns and
markers come from the islands' own tiles by Kanto's rules. Mt. Ember's outside, a map apart in the master, goes on top
of Kindle Road.

Run it after worlds/_mapbuild/townmap.py when an island changes in the master: the places are kanto.json's `away`.

Writes worlds/kanto/townmap/islands.json and .png, in the format src/utilities/townMap.js describes.

    python3 worlds/kanto/master/maps/sevii_townmap.py       (from character)
"""
import json
import os
import pathlib
import re
import sys
import tempfile

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parents[1] / 'townmap'
MASTERS = pathlib.Path(__file__).absolute().parent     # by way of character/worlds, where the tilesets' paths lead
sys.path.insert(0, str(pathlib.Path(__file__).absolute().parents[3]))
from _mapbuild import townmap  # noqa: E402

GRID = (60, 40)             # squares, as Kanto's

TILES_PER_SQUARE = 10       # Kanto has 13: the islands are small, and drawn a little closer
SHORE = 5                   # tiles of land kept round where the player can walk; the rest is only the maps' border

# An island's zones, and its top-left on the page in squares.
ISLES = [
    (('MtEmber',), (1, 0)),
    (('OneIsland', 'KindleRoad', 'TreasureBeach'), (1, 8)),
    (('TwoIsland', 'CapeBrink'), (13, 3)),
    (('ThreeIsland', 'ThreeIslandPort', 'BondBridge'), (38, 0)),
    (('FourIsland',), (1, 31)),
    (('NavelRock',), (22, 11)),
    (('FiveIsland', 'WaterLabyrinth', 'FiveIsleMeadow', 'MemorialPillar', 'ResortGorgeous'), (29, 8)),
    (('SevenIsland', 'TrainerTower', 'CanyonEntrance', 'SevaultCanyon', 'TanobyRuins'), (11, 19)),
    (('SixIsland', 'WaterPath', 'GreenPath', 'RuinValley', 'OutcastIsland'), (46, 13)),
    (('BirthIsland',), (36, 33)),
]

# Buildings that are no place to look for on a map, and the caves that are all one.
NO_MARKER = re.compile(r'(Harbor|Spa)')
MT_EMBER = re.compile(r'MtEmber')

CONFIG = {
    'grid': list(GRID),
    'townOnFoot': True,
    'zones': {'MtEmber': {'rock': True}},
    'links': [{'from': 'KindleRoad', 'to': 'MtEmber'}],
    'landMargin': 0.5,
    'coastSmooth': 0.8,
    'townPattern': r'^(One|Two|Three|Four|Five|Six|Seven)Island$',
}


def far_land(master):
    """The cells of land more than SHORE tiles, over land, from anywhere the player can walk."""
    w, h = master['width'], master['height']
    terrain, walk, _ = townmap.read_cells(master, townmap.TileIndex(master, MASTERS / 'kanto.json'))
    dry = [t not in (townmap.VOID, townmap.SEA) for t in terrain]
    near = bytes(walk)
    for _ in range(SHORE):
        rows = [near[y * w:(y + 1) * w] for y in range(h)]
        near = bytearray(w * h)
        for y in range(h):
            for x in range(w):
                near[y * w + x] = dry[y * w + x] and any(rows[v][max(0, x - 1):x + 2].count(1) for v in range(max(0, y - 1), min(h, y + 2)))
    return {i for i in range(w * h) if dry[i] and not near[i]}


def page_master(master, tps):
    """The master with only the islands, set out on the page. Returns it and each zone's shift, in tiles."""
    tw, th = master['tilewidth'], master['tileheight']
    w, h = master['width'], master['height']
    wide, high = GRID[0] * tps, GRID[1] * tps
    zones = {z['name']: z for z in townmap.read_zones(master)}
    shift, target = {}, {}
    for names, (at_x, at_y) in ISLES:
        left = min(int(zones[n]['x'] // tw) for n in names)
        top = min(int(zones[n]['y'] // th) for n in names)
        for n in names:
            shift[n] = (at_x * tps - left, at_y * tps - top)
    isles = [zones[n] for n in shift]
    for i, zi in enumerate(townmap.zone_raster(isles, w, h, tw, th)):
        if zi < 0:
            continue
        dx, dy = shift[isles[zi]['name']]
        x, y = i % w + dx, i // w + dy
        assert 0 <= x < wide and 0 <= y < high, f'{isles[zi]["name"]} runs off the page'
        assert y * wide + x not in target, f'{isles[zi]["name"]} lies over another island'
        target[y * wide + x] = i

    def moved(obj, zone):
        dx, dy = shift[zone]
        return {**obj, 'x': obj['x'] + dx * tw, 'y': obj['y'] + dy * th}

    border = far_land(master)
    owner = {i: isles[zi]['name'] for i, zi in enumerate(townmap.zone_raster(isles, w, h, tw, th)) if zi >= 0}
    layers = []
    for layer in master['layers']:
        if layer['type'] == 'tilelayer':
            data = [0] * (wide * high)
            for to, i in target.items():
                if i not in border:
                    data[to] = layer['data'][i]
            layers.append({**layer, 'data': data, 'width': wide, 'height': high})
        elif layer['name'] == 'maps':
            layers.append({**layer, 'objects': [moved(o, o['name']) for o in layer['objects'] if o.get('name') in shift]})
        else:
            on = [(o, owner.get(int(o['y'] // th) * w + int(o['x'] // tw))) for o in layer['objects']
                  if 0 <= o['x'] < w * tw and 0 <= o['y'] < h * th]
            layers.append({**layer, 'objects': [moved(o, zone) for o, zone in on if zone]})
    tilesets = [{**t, 'source': os.path.normpath(MASTERS / t['source'])} if 'source' in t else t for t in master['tilesets']]
    return {**master, 'width': wide, 'height': high, 'layers': layers, 'tilesets': tilesets}


def main():
    kanto = json.loads((OUT / 'kanto.json').read_text())
    away = {z['name']: z for z in kanto['away']}
    listed = {n for names, _ in ISLES for n in names}
    assert listed == set(away), f'not the places off Kanto\'s map: {sorted(listed ^ set(away))}'
    master = json.loads((HERE / 'kanto.json').read_text())
    config = json.loads((HERE / 'mapbuild.json').read_text())
    stage = lambda name: config.get(name) or config.get('stages', {}).get(name) or {}
    tps = TILES_PER_SQUARE
    prefix = kanto['scenePrefix']
    places, passages = townmap._places(prefix, HERE / 'kanto_dungeons.json', stage('dungeons').get('nameToSceneKey'),
                                       HERE / 'kanto_inside.json', stage('inside').get('nameToSceneKey'))
    places = {scene: 'MtEmber' if MT_EMBER.match(name) else name for scene, name in places.items() if not NO_MARKER.search(name)}
    with tempfile.TemporaryDirectory() as tmp:
        path = pathlib.Path(tmp) / 'islands.json'
        path.write_text(json.dumps(page_master(master, tps)))
        img, meta, _ = townmap.generate(path, region='ISLANDS', scene_prefix=prefix, dungeon_scenes=places,
                                        passages=passages, cfg={**CONFIG, 'tilesPerSquare': tps})
    # The page's own tiles mean nothing to the game: where a zone is in the master does.
    del meta['origin']
    for z in meta['zones']:
        z['cell'], z['label'] = away[z['name']]['cell'], away[z['name']]['label']
    bare = [z['name'] for z in meta['zones'] if not z['squares']]
    assert not bare and len(meta['zones']) == len(away), f'places with no square: {bare}'
    meta['image'] = 'islands.png'
    img.save(OUT / 'islands.png', optimize=True)
    (OUT / 'islands.json').write_text(json.dumps(meta, indent=1, ensure_ascii=False) + '\n')
    print(f'islands: {len(meta["zones"])} places, {len(meta["points"])} squares, '
          f'{len(meta["landmarks"])} landmarks: {", ".join(lm["label"] for lm in meta["landmarks"])}')


if __name__ == '__main__':
    main()
