// The entrance randomizer over Kanto's own maps: every door is paired both ways, and no seed can shut the player in or
// put something the story needs out of reach.
import { readFileSync } from 'fs';
import { resolve } from 'path';
import config from './doors.js';
import { MAP_REGISTRY, registerWorld, TILESET_JSON_REGISTRY, WORLD_FILES, WORLD_MAP_KEYS } from '@/worlds/registry.js';
import { doorsOf, pairDoors, shuffledWarp } from '@Utilities/doorShuffle.js';

// index.js imports pictures, which Jest can't: register what it does with the maps.
const read = file => readFileSync(resolve(__dirname, file), 'utf8');
const index = read('index.js');
const files = Object.fromEntries([...index.matchAll(/^import (\w+) from '(\.\/maps\/[^']+\.json)';/gm)].map(m => [m[1], m[2]]));
const tilesets = ['kanto_outside', 'kanto_inside', 'kanto_dungeons', 'kanto_interactables'];
registerWorld({
  maps: Object.fromEntries([...index.matchAll(/^ {4}'?(\w+)'?: +(\w+Map),/gm)].map(m => [m[1], JSON.parse(read(files[m[2]]))])),
  worldMapKeys: Object.fromEntries([...index.matchAll(/^ {4}'(\w+\.json)': +'(\w+)',/gm)].map(m => [m[1], m[2]])),
  worldFile: JSON.parse(read('maps/kanto.world')),
  tilesets: Object.fromEntries(tilesets.map(name => [name, { json: JSON.parse(read(`tilesets/${name}.json`)) }])),
  doors: config,
});

const WORLD = config.scene;
const SEEDS = Array.from({ length: 300 }, (_, i) => i * 7919 + 1);
const doors = doorsOf(WORLD);
const ids = list => list.map(d => d.id);
const propOf = (o, name) => o.properties?.find(p => p.name === name)?.value;
const objects = key => MAP_REGISTRY[key].layers.flatMap(l => l.objects ?? []);
const tile = o => ({ x: Math.floor(o.x / 32), y: Math.floor(o.y / 32) });
const outdoorKeys = Object.values(WORLD_MAP_KEYS);

test('every way into a building is a door, and every way out belongs to one', () => {
  expect(doors.length).toBeGreaterThan(100);
  const ways = doors.flatMap(d => d.ways.map(w => w.obj));
  const warps = outdoorKeys.flatMap(objects).filter(o => o.type === 'warp' && propOf(o, 'warp') !== WORLD); // not a path to another map (Mt. Ember)
  expect(warps.filter(o => !ways.includes(o)).map(o => o.name)).toEqual([]);

  expect(ids(doors.filter(d => !d.arrival || !d.exits.length))).toEqual([]);
  const exits = new Set(doors.flatMap(d => d.exits));
  const inside = Object.keys(MAP_REGISTRY).filter(k => k.startsWith('Kanto') && !outdoorKeys.includes(k)).flatMap(objects)
    .filter(o => o.type === 'warp' && [WORLD, '_lastmap_'].includes(propOf(o, 'warp')));
  expect(inside.filter(o => !exits.has(o)).map(o => o.name)).toEqual([]);
});

test('doors.js names real buildings', () => {
  expect([...config.fixed, ...config.key].filter(map => !doors.some(d => d.map === map || d.ways.some(w => `${d.map}/${w.variant}` === map)))).toEqual([]);
});

test('the way out of a door\'s building leads back to the door', () => {
  for (const seed of SEEDS.slice(0, 20)) {
    for (const door of doors) {
      const to = shuffledWarp(WORLD, null, door.tiles[0], seed);
      if (door.fixed) {
        expect(to).toBeNull();
        continue;
      }
      if (!to) continue;      // this one happened to keep its own
      const { map, variant } = to.ways[0];
      const inner = doors.find(d => d.ways === to.ways);
      for (const exit of inner.exits) expect(shuffledWarp(map, variant, tile(exit), seed)).toEqual({ map: WORLD, at: door.out });
    }
  }
});

test('the seed alone decides it, and nearly every door moves', () => {
  const lay = seed => [...pairDoors(doors, config.start, seed)].map(([a, b]) => `${a.id}>${b.id}`);
  expect(lay(5)).toEqual(lay(5));
  expect(lay(5)).not.toEqual(lay(6));
  for (const seed of SEEDS) {
    const pairs = pairDoors(doors, config.start, seed);
    expect(pairs.size).toBe(doors.length);
    expect(new Set(pairs.values()).size).toBe(doors.length);
    const kept = [...pairs].filter(([a, b]) => a === b && !a.fixed);
    expect(kept.length).toBeLessThan(10);
  }
});

/** Every jump down a ledge outside, `[from, to]`: worked out here from the tiles, on the merged map. */
function ledges() {
  const maps = WORLD_FILES[0].maps.filter(f => MAP_REGISTRY[WORLD_MAP_KEYS[f.fileName]]);
  const minX = Math.min(...maps.map(f => f.x));
  const minY = Math.min(...maps.map(f => f.y));
  const jumps = [];
  for (const f of maps) {
    const map = MAP_REGISTRY[WORLD_MAP_KEYS[f.fileName]];
    const sets = [...map.tilesets].sort((a, b) => b.firstgid - a.firstgid);
    for (const layer of map.layers.filter(l => l.type === 'tilelayer')) {
      layer.data.forEach((raw, i) => {
        const gid = raw & 0x1fffffff;
        const set = gid && sets.find(s => s.firstgid <= gid);
        const props = set && TILESET_JSON_REGISTRY[set.source.split('/').pop().replace('.json', '')].tiles?.find(t => t.id === gid - set.firstgid)?.properties;
        if (!props || !props.some(p => p.name === 'sw_jump' && p.value)) return;
        const x = i % map.width + (f.x - minX) / 32;
        const y = Math.floor(i / map.width) + (f.y - minY) / 32;
        const open = side => props.some(p => p.name === `ge_collide_${side}` && !p.value);
        if (open('up')) jumps.push([[x, y - 1], [x, y + 1]]);
        if (open('left')) jumps.push([[x - 1, y], [x + 1, y]]);
        if (open('right')) jumps.push([[x + 1, y], [x - 1, y]]);
      });
    }
  }
  return jumps;
}

test('nothing the story needs is out of reach, and there is a way back from everywhere', () => {
  const areas = doors.areas;
  // A lift goes back to its floors, which its own way out doesn't say.
  const jumps = [...new Set(ledges()
    .map(([a, b]) => [areas.get(a.join()), areas.get(b.join())])
    .concat(doors.oneWay)
    .filter(([a, b]) => a && b && a !== b && !/Elevator#/.test(b)).map(String))].map(s => s.split(','));
  expect(jumps.length).toBeGreaterThan(0);
  const start = doors.find(d => d.town === config.start).area;

  const reach = (from, steps) => {
    const seen = new Set([from]);
    for (const at of seen) for (const [a, b] of steps) if (a === at) seen.add(b);
    return seen;
  };
  const report = [];
  for (const seed of SEEDS) {
    const doorways = [...pairDoors(doors, config.start, seed)].map(([outer, inner]) => [outer.area, inner.building]);
    const back = doorways.map(([a, b]) => [b, a]);
    const walked = reach(start, [...doorways, ...back]);
    for (const d of doors) if (d.key && !walked.has(d.building)) report.push(`${seed}: ${d.id} out of reach`);
    // An island only the ferry goes to keeps all its doors.
    for (const d of doors) if (doors.filter(o => o.area === d.area && !o.fixed).length > 3 && !walked.has(d.area)) report.push(`${seed}: ${d.town} out of reach`);
    // With every field move, all of it.
    const later = doors.flatMap(d => [[d.area, d.laterArea], [d.laterArea, d.area]]);
    const all = reach(start, [...doorways, ...back, ...jumps, ...later]);
    for (const d of doors) if (!d.fixed && (!all.has(d.area) || !all.has(d.building))) report.push(`${seed}: ${d.id} never reached`);

    const jumped = reach(start, [...doorways, ...back, ...later, ...jumps]);
    const home = reach(start, [...doorways, ...back, ...later, ...jumps.map(([a, b]) => [b, a])]);
    for (const at of jumped) if (!home.has(at)) report.push(`${seed}: shut in at ${at} (${doors.find(d => d.area === at)?.town})`);
  }
  const tally = {};
  for (const r of report) { const k = r.split(': ')[1]; tally[k] = (tally[k] ?? 0) + 1; }
  expect(tally).toEqual({});
});
