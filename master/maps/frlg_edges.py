#!/usr/bin/env python3
"""
What is past the edges of the Safari Zone's four areas. FRLG fills it with a border pattern anchored on the map's
top-left corner. The GBA's screen hardly shows it, but ours does, and it doesn't line up with the areas' own trees: they were
cut in half along the edges, and the paths to the next area ended at a wall of trees. Here each edge row and column goes on
outwards: the trees whole, the paths with their fences.

build_kanto_frlg.py uses this when it pads a map (frlg_decomp.py `padded`). Run it by itself to redraw the surroundings
in the master as it is, without rebuilding it (a rerun changes nothing):

    python3 worlds/kanto/master/maps/frlg_edges.py && python3 worlds/_mapbuild/update_maps.py kanto dungeons
"""
import pathlib
import sys

HERE = pathlib.Path(__file__).parent

CONTINUED = tuple(f'SafariZone_{a}' for a in ('Center', 'East', 'North', 'West'))

# A tree is 3 metatiles wide and 2 tall. The first metatile of each row that is drawn as such:
CROWN, FOOT = 757, 765                  # a tree among trees
TRUNK_CROWN, TRUNK_FOOT = 773, 781      # the last tree before a clearing or a fence
GRASS_ROWS = (776, 792, 800)            # the first trees below one
# One tree of the wood with its trunk showing, and the tree under it: drawn as plain trees outside.
PLAIN = {773: CROWN, 789: CROWN, 805: FOOT, 797: FOOT}
ROWS = (CROWN, FOOT, TRUNK_CROWN, TRUNK_FOOT, *GRASS_ROWS, 789, 797, 805)


def _row(m):
    """(the first metatile of its tree row, its column in the tree), or None if `m` isn't a tree's."""
    return next(((r, m - r) for r in ROWS if 0 <= m - r < 3), None)


def _plain(m):
    r = _row(m)
    return PLAIN.get(r[0], r[0]) + r[1] if r else m


def outside(fm):
    """f(x, y): the block at a place outside `fm`; it always collides, as FRLG's border does."""
    def column(x, y):
        """The metatile at row `y` of the map's column `x`, above and below the map too."""
        if 0 <= y < fm.h:
            return fm.metatile(x, y)
        return _plain(fm.metatile(x, y % 2 if y < 0 else fm.h - 2 + (y - fm.h) % 2))

    def at(x, y):
        edge = min(max(x, 0), fm.w - 1)
        m = column(edge, y)
        r = _row(m)
        if x == edge or not r:
            return m
        first, col = r
        below = _row(column(edge, y + 1))
        if first != TRUNK_CROWN or not below or below[0] != TRUNK_FOOT:
            first = PLAIN.get(first, first)
        return first + (col + x - edge) % 3

    return lambda x, y: at(x, y) | 0xC00


def main():
    sys.path.insert(0, str(HERE))
    import build_kanto_frlg as B
    import frlg_decomp as F
    from frlg_puzzles import MasterText, TS, loc_name, offset
    d = F.Decomp(str(B.DEFAULT_DECOMP))
    m = MasterText(B.DUNGEON_MASTER)
    layers = {l['name']: list(l['data']) for l in m.data['layers'] if l['type'] == 'tilelayer'}
    width = m.data['width']
    px, py = B.PAD['dungeons']
    # What each metatile is in the master where it can't be entered, from the areas themselves.
    tiles, zones = {}, []
    for n in CONTINUED:
        fm = d.load_map(n)
        ox, oy = offset(m, loc_name(n), fm)
        zones.append((n, fm, ox, oy))
        for y in range(fm.h):
            for x in range(fm.w):
                if not fm.walkable(x, y):
                    tiles.setdefault(fm.metatile(x, y), [layers[l][(oy + y) * width + ox + x] for l in layers])
    for n, fm, ox, oy in zones:
        out, changed = outside(fm), 0
        for y in range(-py, fm.h + py):
            for x in range(-px, fm.w + px):
                if fm.in_bounds(x, y):
                    continue
                for l, gid in zip(layers, tiles[out(x, y) & 0x3FF]):
                    i = (oy + y) * width + ox + x
                    if layers[l][i] != gid:
                        layers[l][i] = gid
                        changed += 1
        print(f'{n}: {changed} tiles changed')
    for l, data in layers.items():
        m.tiles(l, data)
    print(m.path.name, 'written' if m.save() else 'unchanged')


if __name__ == '__main__':
    main()
