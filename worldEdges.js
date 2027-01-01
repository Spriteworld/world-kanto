import { VIEW_REACH_X, VIEW_REACH_Y } from '@Utilities/mapEdges.js';

/**
 * What is drawn around the outdoor maps. They don't fill the merged world: at the widest view the empty cells between
 * them showed as black. The games repeat a map's border block there; here each empty cell takes after the nearest map
 * edge, so the woods, rock or sea on that edge carries on (with the trees in step), and none of it can be walked on.
 */

/** How far past the maps to draw, in tiles. */
export const REACH_X = VIEW_REACH_X;
export const REACH_Y = VIEW_REACH_Y;

/**
 * The tiles by what they are, as gid_map.json's source tiles (a gen3_outside gid, or `<tileset>:<id>`): the gids in
 * the built maps change when tiles are added.
 * A tree is two tiles wide and repeats every two rows: its crown, then its foot with the next tree's top over it.
 */
const TREE = {
  crown: [[21, 23, 'outside:424'], [22, 24, 'outside:425']],
  foot:  [[5, 39, 'frlg_extra:1962'], [6, 40, 'frlg_extra:1960']],
  last:  [[37], [38]],  // the foot of the lowest row, with no tree below
};
/** Tiles that carry on as another: cliffs and rock of the mainland as plain rock, the rest as themselves. */
const PLAIN = {
  482: [466, 482, 485, 498, 501],
  4129: [4129],
  'outside:793': ['outside:793'],
  'outside:873': ['outside:873'],
  'frlg_extra:1953': ['frlg_extra:1953'],
  'frlg_extra:2232': ['frlg_extra:2232'],
};
/** The see-through tile that can't be walked on or surfed over. */
const WALL = 191;

/**
 * @param {object} gidMap - master/maps/gid_map.json
 * @param {number} shift - merged gid minus the gid in the built maps
 * @returns {{styles: Map<number, object>, crown: number[], foot: number[], last: number[], wall: number}}
 */
export function edgeTiles(gidMap, shift = 0) {
  const gid = (src) => {
    const g = typeof src === 'string' && src.includes(':') ? gidMap.extras_to_kanto[src] : gidMap.gen3_to_kanto[src];
    return g ? g + shift : null;
  };
  const styles = new Map();
  const add = (src, style) => { const g = gid(src); if (g) styles.set(g, style); };
  [TREE.crown, TREE.foot, TREE.last].forEach((row, r) => row.forEach((srcs, col) =>
    srcs.forEach(src => add(src, { col, row: Math.min(r, 1) }))));
  for (const [to, from] of Object.entries(PLAIN)) from.forEach(src => add(src, { plain: gid(to) }));
  return {
    styles,
    crown: [gid(23), gid(24)],
    foot: [gid(39), gid(40)],
    last: [gid(37), gid(38)],
    wall: gid(WALL),
  };
}

/**
 * The cells to draw around the maps.
 * @param {number[][]} layers - the merged tile layers' data, bottom first
 * @param {number} width - of the merged world, in tiles
 * @param {number} height
 * @param {ReturnType<typeof edgeTiles>} tiles
 * @returns {{cells: Array<{x: number, y: number, gid: number}>, joins: Array<{x: number, y: number, from: number, to: number}>}}
 *   `cells` to fill, some of them outside the world (x or y below 0, or past its size); `joins` are the lowest trees
 *   of a map that now have another below, and the tile to show it with
 */
export function worldEdges(layers, width, height, tiles) {
  const W = width + 2 * REACH_X, H = height + 2 * REACH_Y;
  const top = new Int32Array(W * H);          // the topmost tile of a map's cell, 0 where there is none
  const style = new Array(W * H).fill(null);  // what a cell carries on, with a tree's crown-left column and row parity
  let ring = [];
  const at = (x, y) => (y + REACH_Y) * W + x + REACH_X;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = at(x, y), src = y * width + x;
      let s = null;
      for (const data of layers) {
        const g = data[src];
        if (!g || g === tiles.wall) continue;
        top[i] = g;
        s = tiles.styles.get(g) ?? null;
      }
      if (!top[i] && layers.some(data => data[src])) top[i] = tiles.wall;
      if (!s) continue;
      style[i] = s.plain ? s : { ox: (x - s.col) & 1, oy: (y - s.row) & 1 };
      ring.push(i);
    }
  }

  // Spread the maps' edges outwards, a ring of cells at a time: straight neighbours first, so an edge goes straight on.
  while (ring.length) {
    const next = [];
    for (const steps of [[-1, 1, -W, W], [-W - 1, -W + 1, W - 1, W + 1]]) {
      for (const i of ring) {
        const x = i % W;
        for (const step of steps) {
          const n = i + step;
          if (n < 0 || n >= W * H || Math.abs((n % W) - x) > 1 || top[n] || style[n]) continue;
          style[n] = style[i];
          next.push(n);
        }
      }
    }
    ring = next;
  }

  const near = withinReach(top, W, H);
  /** 'crown' or 'foot' where a tree is drawn, on a map or around it. */
  const treeRow = (x, y) => {
    if (x < -REACH_X || y < -REACH_Y || x >= width + REACH_X || y >= height + REACH_Y) return null;
    const i = at(x, y);
    if (top[i]) {
      const s = tiles.styles.get(top[i]);
      return s && !s.plain ? s : null;
    }
    const s = style[i];
    return s && !s.plain ? { col: (x - s.ox) & 1, row: (y - s.oy) & 1 } : null;
  };

  const cells = [], joins = [];
  for (let y = -REACH_Y; y < height + REACH_Y; y++) {
    for (let x = -REACH_X; x < width + REACH_X; x++) {
      const i = at(x, y);
      if (top[i]) {
        const last = tiles.last.indexOf(top[i]);
        if (last < 0 || y + 1 >= height + REACH_Y || top[at(x, y + 1)]) continue;
        const below = treeRow(x, y + 1);
        if (below?.row === 0 && below.col === last) joins.push({ x, y, from: tiles.last[last], to: tiles.foot[last] });
        continue;
      }
      if (!near[i] || !style[i]) continue;
      if (style[i].plain) { cells.push({ x, y, gid: style[i].plain }); continue; }
      const { col, row } = treeRow(x, y);
      const below = treeRow(x, y + 1);
      const row2 = y + 1 >= height + REACH_Y || (below?.row === 0 && below.col === col) ? tiles.foot : tiles.last;
      cells.push({ x, y, gid: (row === 0 ? tiles.crown : row2)[col] });
    }
  }
  return { cells, joins };
}

/** 1 for each cell with a filled one no more than REACH_X across and REACH_Y down from it. */
function withinReach(filled, W, H) {
  const pass = (from, count, length, step, lineStep, reach) => {
    const out = new Uint8Array(W * H);
    for (let line = 0; line < count; line++) {
      for (const [start, dir] of [[0, 1], [length - 1, -1]]) {
        let since = Infinity;
        for (let n = 0, k = start; n < length; n++, k += dir) {
          const i = line * lineStep + k * step;
          since = from[i] ? 0 : since + 1;
          if (since <= reach) out[i] = 1;
        }
      }
    }
    return out;
  };
  return pass(pass(filled, H, W, 1, W, REACH_X), W, H, W, 1, REACH_Y);
}
