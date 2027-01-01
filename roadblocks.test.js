// Kanto's own rules (roadblocks.js) over its compiled maps.
import { readFileSync } from 'fs';
import { resolve } from 'path';
import '@Data/gameDefs/index.js';
import config from './doors.js';
import { list, changes, TILES } from './roadblocks.js';
import { MART_KEYS } from './martKeys.js';
import { setGameDef } from '@Data/gameDef.js';
import { registerWorldRules, WORLD_RULES } from '@Data/worldRuleDefs.js';
import { MAP_REGISTRY, registerWorld, TILESET_JSON_REGISTRY } from '@/worlds/registry.js';
import { mapUnderRules, worldRules } from '@/worlds/worldRules.js';
import store from '@/store/index.js';
import { doorsOf, pairDoors } from '@Utilities/doorShuffle.js';

const read = file => readFileSync(resolve(__dirname, file), 'utf8');
const index = read('index.js');
const files = Object.fromEntries([...index.matchAll(/^import (\w+) from '(\.\/maps\/[^']+\.json)';/gm)].map(m => [m[1], m[2]]));
registerWorld({
  maps: Object.fromEntries([...index.matchAll(/^ {4}'?(\w+)'?: +(\w+Map),/gm)].map(m => [m[1], JSON.parse(read(files[m[2]]))])),
  worldMapKeys: Object.fromEntries([...index.matchAll(/^ {4}'(\w+\.json)': +'(\w+)',/gm)].map(m => [m[1], m[2]])),
  worldFile: JSON.parse(read('maps/kanto.world')),
  tilesets: Object.fromEntries(['kanto_outside', 'kanto_inside', 'kanto_dungeons', 'kanto_interactables']
    .map(name => [name, { json: JSON.parse(read(`tilesets/${name}.json`)) }])),
  doors: config,
});

const play = roadblocks => setGameDef({ roadblocks });
afterEach(() => setGameDef({}));

const objects = map => map.layers.flatMap(l => l.objects ?? []);
const at = o => `${Math.floor(o.x / 32)},${Math.floor(o.y / 32)}`;
const named = (key, name) => objects(mapUnderRules(key)).filter(o => o.name === name);
const prop = (o, name) => o?.properties.find(p => p.name === name)?.value;
/** How many badges something is there without. */
const without = o => Number(prop(o, 'only_if')?.value[0].value);

/** How many badges a guard lets the player by with, and the flag that remembers it. */
const asks = o => {
  const { value, then } = prop(o, 'script').find(c => c.value.cmd === 'if_flag').value;
  return [Number(value), then.find(c => c.value.cmd === 'set_flag').value.key];
};

/** The tiles that can be walked on (`swim`: and swum), with no people or things in the way. */
function open(map, swim = false) {
  const sets = [...map.tilesets].sort((a, b) => b.firstgid - a.firstgid);
  const tiles = new Set();
  for (let i = 0; i < map.width * map.height; i++) {
    let wall = false;
    let solid = false;   // from every side: a bank is only in a walker's way
    let water = false;
    for (const l of map.layers.filter(x => x.data)) {
      const gid = l.data[i] & 0x1fffffff;
      if (!gid) continue;
      if (l.name === 'water') { water = true; continue; }
      const set = sets.find(s => s.firstgid <= gid);
      const props = TILESET_JSON_REGISTRY[set.source.split('/').pop().replace('.json', '')].tiles?.find(t => t.id === gid - set.firstgid)?.properties;
      wall ||= !!props?.some(p => p.name.startsWith('ge_collide') && p.value);
      solid ||= !!props?.some(p => p.name === 'ge_collide' && p.value);
    }
    if (water ? swim && !solid : !wall) tiles.add(`${i % map.width},${Math.floor(i / map.width)}`);
  }
  return tiles;
}

/** Whether one tile can be reached from another, going round objects of these kinds. */
function reaches(key, from, to, { swim = false, around = [], within } = {}) {
  const map = mapUnderRules(key);
  const tiles = open(map, swim);
  for (const o of objects(map).filter(x => around.includes(x.type))) {
    for (let x = 0; x < (o.width || 32) / 32; x++) for (let y = 0; y < (o.height || 32) / 32; y++) tiles.delete(`${Math.floor(o.x / 32) + x},${Math.floor(o.y / 32) + y}`);
  }
  const seen = new Set([from.join()]);
  for (const tile of seen) {
    const [x, y] = tile.split(',').map(Number);
    for (const next of [`${x + 1},${y}`, `${x - 1},${y}`, `${x},${y + 1}`, `${x},${y - 1}`]) {
      if (tiles.has(next) && (!within || within(...next.split(',').map(Number)))) seen.add(next);
    }
  }
  return seen.has(to.join());
}

test('as they come, no map is changed', () => {
  play({});
  for (const [key, map] of Object.entries(MAP_REGISTRY)) expect(mapUnderRules(key)).toBe(map);
  play(Object.fromEntries(list.map(r => [r.key, r.fallback])));
  for (const [key, map] of Object.entries(MAP_REGISTRY)) expect(mapUnderRules(key)).toBe(map);
});

test('each has its fallback among its values, and words for all of them', () => {
  for (const r of list) {
    expect([r.key, r.values.includes(r.fallback)]).toEqual([r.key, true]);
    for (const v of r.values) expect([r.key, v, typeof r.format(v), typeof (r.help[v] ?? r.help)]).toEqual([r.key, v, 'string', 'string']);
  }
});

test.each(list.flatMap(r => r.values.filter(v => v !== r.fallback && v !== 'random').map(v => [r.key, v])))('%s: %s changes maps that are there, on open tiles', (key, value) => {
  const made = changes({ [key]: value });
  expect(Object.keys(made).length).toBeGreaterThan(0);
  play({ [key]: value });
  for (const map of Object.keys(made)) {
    const changed = mapUnderRules(map);
    expect([map, changed === MAP_REGISTRY[map]]).toEqual([map, false]);
    const free = open(changed, true);
    const before = new Set(objects(MAP_REGISTRY[map]).map(o => o.id));
    for (const o of objects(changed).filter(x => !before.has(x.id))) {
      expect([o.name, at(o), free.has(at(o))]).toEqual([o.name, at(o), true]);
      const under = objects(changed).filter(x => x !== o && at(x) === at(o) && !['warpLocation', 'location', 'zone', 'encounter'].includes(x.type));
      expect([o.name, under.map(x => x.name)]).toEqual([o.name, []]);
    }
  }
});

test('the guards ask for the number of badges picked, and are gone at none', () => {
  play({ viridianGym: 3, route22Gate: 5, route23Guards: 6, eliteFour: 8, ceruleanCave: 4 });
  expect(without(named('KantoViridianCity', 'ViridianGymDoorLocked')[0])).toBe(3);
  const [gate] = named('KantoRoute22NorthEntrance', 'Route22NorthEntranceBoulderBadgeGuardTrigger0');
  expect(asks(gate)).toEqual([5, 'shown_boulderbadge']);
  expect(prop(gate, 'only_if')).toMatchObject({ key: 'shown_boulderbadge', value: [{ value: 'false' }] });
  const guards = objects(mapUnderRules('KantoRoute23')).filter(o => /BadgeGuard/.test(o.name));
  expect(guards.map(o => o.name).sort()).toEqual(['Route23CascadeBadgeGuard', 'Route23CascadeBadgeGuardTrigger0', 'Route23CascadeBadgeGuardTrigger3']);
  expect(guards.map(asks)).toEqual(guards.map(() => [6, 'shown_cascadebadge']));
  expect(without(named('KantoIndigoPlateauPokemonCenterF1', 'EliteFourBadgeCheck')[0])).toBe(8);
  expect(without(named('KantoCeruleanCity', 'CeruleanCityCooltrainerM')[0])).toBe(4);
  play({ viridianGym: 0, route22Gate: 0, route23Guards: 0, ceruleanCave: 0 });
  expect(named('KantoViridianCity', 'ViridianGymDoorLocked')).toEqual([]);
  expect(objects(mapUnderRules('KantoRoute23')).filter(o => /BadgeGuardTrigger/.test(o.name))).toEqual([]);
  expect(named('KantoCeruleanCity', 'CeruleanCityCooltrainerM')).toEqual([]);
});

test('the Elite Four can\'t be reached around the badge check', () => {
  play({ eliteFour: 8 });
  const map = mapUnderRules('KantoIndigoPlateauPokemonCenterF1');
  const [check] = named('KantoIndigoPlateauPokemonCenterF1', 'EliteFourBadgeCheck');
  const way = objects(map).filter(o => o.type === 'warp' && /Lorelei|League|Elite/i.test(JSON.stringify(o)));
  expect(way.length).toBeGreaterThan(0);
  for (const o of way) {
    const [x, y] = at(o).split(',').map(Number);
    const tiles = open(map);
    const next = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].map(String).filter(t => tiles.has(t));
    expect([o.name, next]).toEqual([o.name, [at(check)]]);
  }
});

test('the ghost is on every way to POKéMON TOWER\'s stairs', () => {
  play({ pokemonTower: true });
  const map = mapUnderRules('KantoPokemonTowerF1');
  const [stairs] = objects(map).filter(o => o.type === 'warp' && prop(o, 'warp') === 'KantoPokemonTowerF2');
  const [x, y] = at(stairs).split(',').map(Number);
  const tiles = open(map);
  const ghosts = objects(map).filter(o => /Ghost/.test(o.name)).map(at);
  expect([[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].map(String).filter(t => tiles.has(t)).filter(t => !ghosts.includes(t))).toEqual([]);
});

test('ROUTE 10: the WATERFALL is the way by water between the two sides', () => {
  const lake = [29, 57];
  const pool = [29, 67];
  play({});
  expect(reaches('KantoRoute10', lake, pool, { swim: true })).toBe(false);
  play({ route10Waterfall: true });
  expect(reaches('KantoRoute10', lake, pool, { swim: true })).toBe(true);
  expect(reaches('KantoRoute10', lake, pool, { swim: true, around: ['waterfall'] })).toBe(false);
});

test('ROUTE 12: boulders shut the way to each neighbour, and rocks the sea around SNORLAX', () => {
  const kinds = ['strengthBoulder', 'pkmn'];
  const spots = [[[11, 2], [11, 6]], [[2, 70], [7, 70]], [[14, 93], [14, 97]]];
  play({});
  const now = spots.map(([a, b]) => reaches('KantoRoute12', a, b, { around: ['strengthBoulder'] }));
  expect(now).toEqual([true, true, true]);
  play({ route12Boulders: true });
  expect(spots.map(([a, b]) => reaches('KantoRoute12', a, b, { around: kinds }))).toEqual([false, false, false]);
  const sea = { swim: true, within: (x, y) => x >= 16 && y >= 66 && y <= 74 };
  expect(reaches('KantoRoute12', [17, 68], [17, 73], sea)).toBe(true);
  play({ route12Rocks: true });
  expect(reaches('KantoRoute12', [17, 68], [17, 73], sea)).toBe(false);
});

test('ROUTE 23: the trees and the WATERFALL are across the whole way', () => {
  play({});
  expect(reaches('KantoRoute23', [33, 63], [33, 66], { around: ['cutTree'] })).toBe(true);
  expect(reaches('KantoRoute23', [28, 101], [28, 94], { swim: true, around: ['waterfall'] })).toBe(true);
  play({ route23Trees: true, route23Waterfall: true });
  expect(reaches('KantoRoute23', [33, 63], [33, 66], { around: ['cutTree'] })).toBe(false);
  expect(reaches('KantoRoute23', [28, 101], [28, 94], { swim: true, around: ['waterfall'] })).toBe(false);
  expect(reaches('KantoRoute23', [28, 101], [28, 94], { swim: true })).toBe(true);
});

test('MART KEYS: every mart door but the parcel\'s has a key, which can be walked to from a way onto its map', () => {
  play({ martKeys: true });
  const doors = Object.values(MAP_REGISTRY).flatMap(objects).filter(o => o.type === 'warp' && prop(o, 'warp') === 'KantoPokeMart');
  const variants = new Set(doors.map(o => prop(o, 'warp-variant')));
  expect([...variants].sort()).toEqual([...MART_KEYS.filter(k => k.shop.variant).map(k => k.shop.variant), 'viridian_oaks_parcel'].sort());
  // Where the player comes onto each key's map: the side they walk on from, or the way in from a building or cave.
  const from = {
    viridian: [28, 38], pewter: [47, 69], cerulean: [28, 45], vermilion: [28, 10], lavender: [18, 68], celadon: [19, 32],
    fuchsia: [18, 18], saffron: [30, 32], cinnabar: [27, 32], three_island: [36, 22], four_island: [37, 41], six_island: [9, 67], seven_island: [52, 0],
  };
  for (const k of MART_KEYS) {
    const [key] = named(k.place, k.name.replaceAll(' ', ''));
    expect([k.item, prop(key, 'item'), at(key)]).toEqual([k.item, k.item, `${k.x},${k.y}`]);
    const start = from[k.item.replace('_mart_key', '')];
    const around = ['cutTree', 'rockSmash', 'strengthBoulder', 'npc'];
    expect([k.item, open(mapUnderRules(k.place)).has(start.join()), reaches(k.place, start, [k.x, k.y], { around })]).toEqual([k.item, true, true]);
  }
});

test('ROUTE 16: the rock opens a way from above the fence to below it', () => {
  play({});
  const near = (x, y) => x >= 38 && x <= 46 && y >= 28 && y <= 36;
  expect(reaches('KantoRoute16', [42, 30], [42, 33], { within: near })).toBe(false);
  play({ route16Rock: true });
  expect(reaches('KantoRoute16', [42, 30], [42, 33], { within: near })).toBe(true);
  expect(reaches('KantoRoute16', [42, 30], [42, 33], { within: near, around: ['rockSmash'] })).toBe(false);
});

test('VICTORY ROAD: every switch that rocks are put around is shut off by them', () => {
  play({ victoryRoadRocks: true });
  for (const [key, spots] of [['KantoVictoryRoadF1', [[40, 28]]], ['KantoVictoryRoadF2', [[22, 31], [34, 31]]], ['KantoVictoryRoadF3', [[27, 19]]]]) {
    const map = mapUnderRules(key);
    const tiles = open(map);
    const rocks = objects(map).filter(o => /^VictoryRoadF\dRock/.test(o.name)).map(at);
    for (const [x, y] of spots) {
      expect([key, [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].map(String).filter(t => tiles.has(t) && !rocks.includes(t))]).toEqual([key, []]);
    }
  }
});

test('the shuffled doors all pair up with every roadblock in place, and the same ones do as before with none', () => {
  const lay = () => [...pairDoors(doorsOf(config.scene), config.start, 5)].map(([a, b]) => `${a.id}>${b.id}`);
  play({});
  const usual = lay();
  play(Object.fromEntries(list.map(r => [r.key, r.values.at(-1)])));
  const doors = doorsOf(config.scene);
  for (let seed = 1; seed < 40; seed++) {
    const pairs = pairDoors(doors, config.start, seed);
    expect(new Set(pairs.values()).size).toBe(doors.length);
  }
  play({});
  expect(lay()).toEqual(usual);
});

test('Rock Tunnel is dark until its rule is off; Viridian Forest only once its rule is on', () => {
  const isDark = key => mapUnderRules(key).properties.find(p => p.name === 'map-settings').value.can_see === false;
  const places = ['KantoRockTunnelF1', 'KantoRockTunnelBF1', 'KantoViridianForest'];
  play({});
  expect(places.map(isDark)).toEqual([true, true, false]);
  play({ darkRockTunnel: false, darkViridianForest: true });
  expect(places.map(isDark)).toEqual([false, false, true]);
});

test('a dark cave at random is dark or not by the seed, the same all through it and for the whole save', () => {
  const caves = {
    darkViridianForest: ['KantoViridianForest'],
    darkMtMoon: ['KantoMtMoonF1', 'KantoMtMoonBF1', 'KantoMtMoonBF2'],
    darkDiglettsCave: ['KantoDiglettsCaveNorthEntrance', 'KantoDiglettsCaveBF1', 'KantoDiglettsCaveSouthEntrance'],
    darkRockTunnel: ['KantoRockTunnelF1', 'KantoRockTunnelBF1'],
    darkVictoryRoad: ['KantoVictoryRoadF1', 'KantoVictoryRoadF2', 'KantoVictoryRoadF3'],
  };
  const isDark = key => mapUnderRules(key).properties.find(p => p.name === 'map-settings').value.can_see === false;
  const draw = (seed) => {
    store.state.game.seed = seed;
    return Object.values(caves).map((maps) => {
      const floors = new Set(maps.map(isDark));
      expect(floors.size).toBe(1);
      return [...floors][0];
    }).join();
  };
  const was = store.state.game.seed;
  play(Object.fromEntries(Object.keys(caves).map(key => [key, 'random'])));
  const seeds = Array.from({ length: 200 }, (_, i) => i);
  const drawn = seeds.map(draw);
  expect(new Set(drawn).size).toBeGreaterThan(28);   // of 32: each place by itself
  expect(seeds.map(draw)).toEqual(drawn);
  for (const i of Object.keys(caves).keys()) {
    const dark = drawn.filter(d => d.split(',')[i] === 'true').length;
    expect(dark).toBeGreaterThan(70);
    expect(dark).toBeLessThan(130);
  }
  store.state.game.seed = was;
});

test('they go with the world the game is set in', () => {
  const other = [{ key: 'gate', path: 'gates.gate', values: [false, true], fallback: false }];
  registerWorldRules('elsewhere', { list: other, changes: () => ({}) });
  expect(worldRules({ startScene: 'KantoHeroHouse' })).toBe(list);
  expect(worldRules({ startScene: 'ElsewhereTown' })).toBe(other);
  expect(worldRules({ startScene: 'Nowhere' })).toEqual([]);
  expect(worldRules(undefined)).toEqual([]);
  delete WORLD_RULES.elsewhere;
});

// The built maps' gids move when tiles are added. If this fails, the numbers it expects go into roadblocks.js.
test('the tiles that rules put down are the ones meant', () => {
  const { gen3_to_kanto: gen3, extras_to_kanto: extras } = require('./master/maps/gid_map.json');
  expect(TILES).toEqual({
    fall: [1064, 1065, 1065].map(id => extras[`frlg_extra:${id}`]),
    water: gen3[4129],
    bank: {
      left: gen3[2307], right: gen3[2309], bottomLeft: gen3[2323], bottom: gen3[2324], bottomRight: gen3[2325],
      cornerLeft: gen3[2311], cornerRight: gen3[2312],
    },
    rock: { top: gen3[482], face: gen3[501], left: gen3[451], right: gen3[452] },
    fence: { left: gen3[419], middle: gen3[421] },
  });
});
