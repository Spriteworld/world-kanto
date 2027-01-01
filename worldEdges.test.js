import fs from 'node:fs';
import path from 'node:path';
import { REACH_X, REACH_Y, edgeTiles, worldEdges } from './worldEdges.js';

const read = (file) => JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
const gidMap = read('master/maps/gid_map.json');
const tiles = edgeTiles(gidMap);
const [ROCK, SEA] = [482, 4129].map(src => gidMap.gen3_to_kanto[src]);
const [[CL, CR], [FL, FR], [LL, LR]] = [tiles.crown, tiles.foot, tiles.last];

/** The cells of a one-layer map drawn around: a text row per row, from (x0, y0). */
function drawn(rows, x0, y0, w, h) {
  const width = rows[0].length;
  const { cells, joins } = worldEdges([rows.flat()], width, rows.length, tiles);
  const at = new Map(cells.map(c => [`${c.x},${c.y}`, c.gid]));
  return { joins, grid: Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => at.get(`${x0 + x},${y0 + y}`) ?? 0)) };
}

test('every tile it draws with is in the built tileset', () => {
  expect([...tiles.crown, ...tiles.foot, ...tiles.last, tiles.wall, ROCK, SEA].every(Boolean)).toBe(true);
});

test('rock and sea carry on past the edge they are on', () => {
  const { grid } = drawn([[ROCK, 1, SEA]], -2, 0, 7, 1);
  expect(grid).toEqual([[ROCK, ROCK, 0, 0, 0, SEA, SEA]]);
});

test('trees stay in step with the ones on the map', () => {
  const { grid } = drawn([[CL, CR], [FL, FR]], -2, -2, 6, 4);
  expect(grid).toEqual([
    [CL, CR, CL, CR, CL, CR],
    [FL, FR, FL, FR, FL, FR],
    [CL, CR, 0, 0, CL, CR],
    [FL, FR, 0, 0, FL, FR],
  ]);
});

test('the lowest tree of a map gets the top of the one now drawn below', () => {
  const { grid, joins } = drawn([[CL, CR], [LL, LR]], 0, 2, 2, 1);
  expect(grid).toEqual([[CL, CR]]);
  expect(joins).toEqual([{ x: 0, y: 1, from: LL, to: FL }, { x: 1, y: 1, from: LR, to: FR }]);
});

test('a tree with something else below ends at its foot', () => {
  expect(drawn([[CL, CR], [0, 0], [1, 1]], 0, 1, 2, 1).grid).toEqual([[LL, LR]]);
});

test('no gap is left within the widest view of any outdoor map', () => {
  const { maps } = read('maps/kanto.world');
  const minX = Math.min(...maps.map(m => m.x)), minY = Math.min(...maps.map(m => m.y));
  const width = (Math.max(...maps.map(m => m.x + m.width)) - minX) / 32;
  const height = (Math.max(...maps.map(m => m.y + m.height)) - minY) / 32;
  const layers = {};
  for (const m of maps) {
    const map = read(`maps/${m.fileName}`);
    for (const l of map.layers.filter(l => l.type === 'tilelayer')) {
      const data = layers[l.name] ??= new Int32Array(width * height);
      l.data.forEach((g, i) => {
        if (g) data[((m.y - minY) / 32 + Math.floor(i / map.width)) * width + (m.x - minX) / 32 + i % map.width] = g;
      });
    }
  }
  const all = Object.values(layers);
  const { cells } = worldEdges(all, width, height, tiles);
  const W = width + 2 * REACH_X, H = height + 2 * REACH_Y;
  const full = new Uint8Array(W * H);
  for (let i = 0; i < width * height; i++) {
    if (all.some(d => d[i])) full[(Math.floor(i / width) + REACH_Y) * W + i % width + REACH_X] = 1;
  }
  const map = full.slice();
  // Never drawn over a map.
  expect(cells.filter(c => map[(c.y + REACH_Y) * W + c.x + REACH_X])).toEqual([]);
  cells.forEach(c => { full[(c.y + REACH_Y) * W + c.x + REACH_X] = 1; });

  // How many gaps there are above and left of each corner, to count those in any rectangle.
  const sum = new Int32Array((W + 1) * (H + 1));
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      sum[(y + 1) * (W + 1) + x + 1] = !full[y * W + x] + sum[y * (W + 1) + x + 1] + sum[(y + 1) * (W + 1) + x] - sum[y * (W + 1) + x];
    }
  }
  const black = [];
  for (let y = REACH_Y; y < H - REACH_Y; y++) {
    for (let x = REACH_X; x < W - REACH_X; x++) {
      if (!map[y * W + x]) continue;
      const [l, t, r, b] = [x - REACH_X, y - REACH_Y, x + REACH_X + 1, y + REACH_Y + 1];
      const gaps = sum[b * (W + 1) + r] - sum[t * (W + 1) + r] - sum[b * (W + 1) + l] + sum[t * (W + 1) + l];
      if (gaps) black.push(`${x - REACH_X},${y - REACH_Y}: ${gaps}`);
    }
  }
  expect(black).toEqual([]);
});

// The shoreline under Fuchsia's south-west woods was in no zone, so the trees were carried on into the sea.
test('the coast south-west of Fuchsia is all map, as far as Route 19', () => {
  const master = read('master/maps/kanto.json');
  const zones = master.layers.find(l => l.name === 'maps').objects;
  const r18 = zones.find(o => o.name === 'Route18'), r19 = zones.find(o => o.name === 'Route19');
  const y = 361;
  expect((r18.y + r18.height) / 32).toBeGreaterThan(y);
  expect((r18.x + r18.width) / 32).toBeGreaterThanOrEqual(r19.x / 32);
  const floor = master.layers.find(l => l.name === 'floor').data;
  expect(floor.slice(y * master.width + r18.x / 32, y * master.width + r19.x / 32).every(Boolean)).toBe(true);
});
