// Kanto's built maps (maps/*.json): every interaction object sits on the tile grid. The player's Z finds a static
// interactable by an exact tile match (Player.handleInteractables), so a sign one pixel off the grid (Pallet Town's,
// at y 289) could never be read. Lights are left out: a glow is placed by the pixel.
import { readdirSync, readFileSync } from 'fs';
import { basename, join, resolve } from 'path';
import flyPoints from './flyPoints.js';
import flags from './flags.js';
import kantoDef from './gameDef.js';
import { pointInPolygon } from '@Objects/interactables/encounter.js';

const dir = resolve(__dirname, 'maps');
const OFF_GRID_OK = new Set(['light']);

test('every interaction object is on the tile grid', () => {
  const offGrid = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    for (const layer of map.layers ?? []) {
      if (layer.type !== 'objectgroup' || layer.name !== 'interactions') continue;
      for (const o of layer.objects) {
        if (OFF_GRID_OK.has(o.type)) continue;
        // A tile object (gid) is anchored at its bottom-left corner.
        const top = o.gid ? o.y - o.height : o.y;
        if (o.x % map.tilewidth || top % map.tileheight) offGrid.push(`${file} #${o.id} ${o.type} ${o.name ?? ''} (${o.x}, ${o.y})`);
      }
    }
  }
  expect(offGrid).toEqual([]);
});

// gen3_outside's tile 4361 is a barred door, for a door with nothing behind it yet. Drawn above the ground layer it blocks
// nobody: it only covers the real door, and the door's opening. A warp must never be under one.
test('no warp is behind a barred door', () => {
  const BARRED_DOOR = 4361;
  const master = JSON.parse(readFileSync(resolve(__dirname, 'master/maps/kanto.json'), 'utf8'));
  const gid = master.tilesets.find(t => t.source.endsWith('/gen3_outside.json')).firstgid + BARRED_DOOR;
  const barred = new Set(master.layers.filter(l => l.type === 'tilelayer')
    .flatMap(l => l.data.flatMap((g, i) => ((g & 0x1fffffff) === gid ? [i] : []))));
  const warps = master.layers.filter(l => l.type === 'objectgroup').flatMap(l => l.objects).filter(o => o.type === 'warp');
  expect(warps.length).toBeGreaterThan(0);
  expect(warps.filter(o => barred.has(Math.floor(o.y / 32) * master.width + Math.floor(o.x / 32))).map(o => o.name)).toEqual([]);
});

// Many devices can't load a texture over 4096px; the map then draws black.
test('every tileset image is small enough for any device to load', () => {
  const tilesets = resolve(dir, '../tilesets');
  const images = readdirSync(tilesets).filter(f => f.endsWith('.png'));
  expect(images.length).toBeGreaterThan(0);
  const size = f => { const png = readFileSync(resolve(tilesets, f)); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };
  expect(images.filter(f => Math.max(...size(f)) > 4096)).toEqual([]);
});

// FireRed's rooms have a mat three warps wide: the door outside leads to its middle, which is the only one that
// works from inside. The Game Corner's is the exception: FireRed's own door leads to its left.
test('a door leads onto the mat of its room, and only the middle of the mat leads back out', () => {
  const objects = (map, type) => map.layers.filter(l => l.type === 'objectgroup').flatMap(l => l.objects)
    .filter(o => o.type === type).map(o => ({
      name: o.name, x: Math.floor(o.x / 32), y: Math.floor(o.y / 32),
      ...Object.fromEntries((o.properties ?? []).map(p => [p.name, p.value])),
    }));
  const maps = readdirSync(dir).filter(f => f.endsWith('.json')).map(f => JSON.parse(readFileSync(resolve(dir, f), 'utf8')));
  const rooms = new Map(maps.flatMap(map => objects(map, 'warpLocation').map(o => [o.name, { map, at: o }])));
  const doors = maps.flatMap(map => objects(map, 'warp')).filter(w => w['warp-style'] === 'door' && rooms.has(w['warp-location'])
    && w.name !== 'CeladonCityGameCornerW0Door');
  let checked = 0;
  const off = [];
  for (const door of doors) {
    const { map, at } = rooms.get(door['warp-location']);
    const warps = objects(map, 'warp');
    // The S.S. Anne's lead onto the mat itself, most others in front of it.
    const onIt = warps.some(w => w.x === at.x && w.y === at.y);
    const mat = new Set(warps.filter(w => w.y >= at.y && w.y <= at.y + (onIt ? 0 : 2)).map(w => w.x));
    if (!mat.size) continue;
    checked++;
    if (!mat.has(at.x)) off.push(`${door.name} arrives beside its mat, at x ${at.x}`);
    else if (mat.has(at.x - 1) !== mat.has(at.x + 1)) off.push(`${door.name}: the mat's edge at x ${at.x} leads out too`);
  }
  expect(checked).toBeGreaterThan(100);
  expect(off).toEqual([]);
});

const prop = (o, name) => o?.properties?.find(p => p.name === name)?.value;

/** Every map's warps that pass `test`, and the one at each arrival place (warpLocation) that is on one. */
function warpsAndPlaces(test) {
  const warps = [];
  const places = new Map();
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const objects = JSON.parse(readFileSync(resolve(dir, file), 'utf8')).layers.filter(l => l.type === 'objectgroup').flatMap(l => l.objects);
    const here = objects.filter(o => o.type === 'warp' && test(o));
    warps.push(...here);
    for (const o of objects.filter(o => o.type === 'warpLocation')) places.set(o.name, here.filter(w => w.x === o.x && w.y === o.y));
  }
  return { warps, places };
}

// As in FireRed. It can't send them straight back: a warp only takes a player who steps onto its tile.
test('a warp pad leads onto the pad at its other end', () => {
  const { warps, places } = warpsAndPlaces(o => prop(o, 'warp-style') === 'pad');
  expect(warps.length).toBe(64); // Silph Co.'s 34 and Saffron Gym's 30
  const there = w => places.get(prop(w, 'warp-location'))?.[0];
  expect(warps.filter(w => there(there(w)) !== w).map(w => w.name)).toEqual([]);
});

test('a ladder leads onto the ladder at its other end', () => {
  const { places } = warpsAndPlaces(o => !prop(o, 'warp-style'));
  const on = [...places].filter(([, w]) => w.length).map(([name]) => name);
  expect(on).toEqual(expect.arrayContaining([
    'MtMoonF1W0', 'MtMoonBF1W0', 'RockTunnelF1W1', 'RockTunnelBF1W0', 'VictoryRoadF1W0', 'CeruleanCaveF2W0', 'SeafoamIslandsBF1W0',
    'DiglettsCaveBF1W0', 'NavelRockForkW1', 'NavelRockPath1Left', 'NavelRockPath1Right', 'NavelRockPath2Upper', 'NavelRockPath2Lower',
  ]));
  expect(on.length).toBe(116);
});

// FireRed's rooms are only joined by the pads.
test('every room of Saffron Gym can be reached by its pads, SABRINA\'s too', () => {
  const objects = JSON.parse(readFileSync(resolve(dir, 'saffron_gym.json'), 'utf8')).layers.flatMap(l => l.objects ?? []);
  const room = o => `${Math.floor(o.x / 320)},${Math.floor(o.y / 256)}`;
  const reached = new Set([room(objects.find(o => o.name === 'SaffronCityEntry'))]);
  for (const from of reached) {
    for (const pad of objects.filter(o => prop(o, 'warp-style') === 'pad' && room(o) === from)) {
      reached.add(room(objects.find(o => o.name === prop(pad, 'warp-location'))));
    }
  }
  expect(reached.size).toBe(9);
  expect(reached).toContain(room(objects.find(o => o.name === 'SaffronGymSabrina')));
});

// A warp's arrival tile must be walkable: grid-engine lets the player stand on a ge_collide tile but never step back
// onto it, so the door behind them can't be re-entered, and with blocked neighbours too they are trapped (Celadon's
// Restaurant, House1 and Hotel steps, the S.S. Anne pier). Every arrival is on the ground char layer, which in
// grid-engine takes every tile layer up to and including `ground`.
test('every warp arrival (warpLocation) is on a walkable tile', () => {
  const collideCache = new Map();
  const collideIds = path => {
    if (!collideCache.has(path)) {
      const ts = JSON.parse(readFileSync(path, 'utf8'));
      collideCache.set(path, new Set((ts.tiles ?? [])
        .filter(t => t.properties?.some(p => p.name === 'ge_collide' && p.value)).map(t => t.id)));
    }
    return collideCache.get(path);
  };
  const blocked = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const tilesets = (map.tilesets ?? []).filter(t => t.source)
      .map(t => ({ firstgid: t.firstgid, collide: collideIds(resolve(dir, t.source)) }))
      .sort((a, b) => b.firstgid - a.firstgid);
    const isCollide = gid => {
      const ts = tilesets.find(t => t.firstgid <= gid);
      return !!ts && ts.collide.has(gid - ts.firstgid);
    };
    const tileLayers = map.layers.filter(l => l.type === 'tilelayer');
    const groundAt = tileLayers.findIndex(l => l.name === 'ground');
    const groundLayers = tileLayers.slice(0, groundAt + 1).filter(l => l.data);
    for (const layer of map.layers) {
      if (layer.type !== 'objectgroup' || layer.name !== 'interactions') continue;
      for (const o of layer.objects) {
        if (o.type !== 'warpLocation') continue;
        const x = Math.floor(o.x / map.tilewidth), y = Math.floor(o.y / map.tileheight);
        const hit = groundLayers.find(l => isCollide(l.data[y * map.width + x] & 0x1fffffff));
        // One with `surf` lands the player surfing: on water, with nothing else in the way.
        if (o.properties?.some(p => p.name === 'surf' && p.value)) {
          if (hit?.name !== 'water') blocked.push(`${file} ${o.name} (${x}, ${y}) should be on water`);
          continue;
        }
        if (hit) blocked.push(`${file} ${o.name} (${x}, ${y}) on ${hit.name}`);
      }
    }
  }
  expect(blocked).toEqual([]);
});

// A tile only ever placed above the ground layer (middle, top) never collides: grid-engine ignores it for a walker
// on the ground char layer, but the game's all-layer checks (surfing, trainer sight) would not. The map build drops
// ge_collide from such tiles (_mapbuild lib.top_only_tiles); a tile also used lower down, a floor or wall tile reused
// overhead, keeps it.
test('no tile used only above the ground layer collides', () => {
  const ABOVE = new Set(['middle', 'top', 'sky']);
  const above = new Map(), below = new Set();
  const tilesets = new Map();
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const refs = (map.tilesets ?? []).filter(t => t.source)
      .map(t => ({ firstgid: t.firstgid, path: resolve(dir, t.source) }))
      .sort((a, b) => b.firstgid - a.firstgid);
    for (const layer of map.layers.filter(l => l.type === 'tilelayer' && l.data)) {
      layer.data.forEach((raw, i) => {
        const gid = raw & 0x1fffffff;
        const ts = gid && refs.find(t => t.firstgid <= gid);
        if (!ts) return;
        const key = `${ts.path}#${gid - ts.firstgid}`;
        tilesets.set(ts.path, null);
        if (!ABOVE.has(layer.name)) below.add(key);
        else if (!above.has(key)) above.set(key, `${file} ${layer.name} (${i % map.width}, ${Math.floor(i / map.width)})`);
      });
    }
  }
  for (const path of tilesets.keys()) {
    const ts = JSON.parse(readFileSync(path, 'utf8'));
    tilesets.set(path, new Set((ts.tiles ?? [])
      .filter(t => t.properties?.some(p => p.name.startsWith('ge_collide') && p.value)).map(t => t.id)));
  }
  const colliding = [...above].filter(([key]) => !below.has(key))
    .filter(([key]) => { const [path, id] = key.split('#'); return tilesets.get(path).has(Number(id)); })
    .map(([key, where]) => `${key.split('/').pop()} first at ${where}`);
  expect(colliding).toEqual([]);
});

// A ledge jumps from the ground up: on the middle layer the walker's own layer doesn't stop at it, so it could be
// climbed (Cerulean City, east of the Gym).
test('every ledge tile is on or below the ground layer', () => {
  const jumps = new Map(); // tileset path → ids of its sw_jump tiles
  const raised = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const refs = (map.tilesets ?? []).filter(t => t.source)
      .map(t => ({ firstgid: t.firstgid, path: resolve(dir, t.source) })).sort((a, b) => b.firstgid - a.firstgid);
    for (const { path } of refs) {
      if (jumps.has(path)) continue;
      jumps.set(path, new Set((JSON.parse(readFileSync(path, 'utf8')).tiles ?? [])
        .filter(t => t.properties?.some(p => p.name === 'sw_jump' && p.value)).map(t => t.id)));
    }
    for (const layer of map.layers.filter(l => ['middle', 'top', 'sky'].includes(l.name) && l.data)) {
      layer.data.forEach((raw, i) => {
        const gid = raw & 0x1fffffff;
        const ts = gid && refs.find(t => t.firstgid <= gid);
        if (ts && jumps.get(ts.path).has(gid - ts.firstgid)) raised.push(`${file} ${layer.name} (${i % map.width}, ${Math.floor(i / map.width)})`);
      });
    }
  }
  expect([...jumps.values()].some(ids => ids.size)).toBe(true);
  expect(raised).toEqual([]);
});

// Fly lands below a Pokémon Center's door (home's in Pallet Town): each point must be under the right one, and walkable.
test('every fly point is on open ground below its door, in its own location; a route\'s is clear of grass, objects and trainers', () => {
  const master = JSON.parse(readFileSync(resolve(__dirname, 'master/maps/kanto.json'), 'utf8'));
  const { width, tilewidth: size } = master;
  const MERGED_ROWS_UP = 11; // KantoWorld.masterTile
  const FLAG_NAMES = { route10: 'rock_tunnel' }; // the Center's own script calls it that
  const OTHER_DOORS = { visited_pallet: 'HeroHouseF1Warp', visited_indigo: 'IndigoPlateauPokemonCenterF1W0Door', visited_one_island: 'OneIslandWarp0' };
  const objects = name => master.layers.find(l => l.name === name).objects;
  const collide = master.tilesets.filter(t => t.source).flatMap((t) => {
    // Tiled's path to it only holds where the worlds sit side by side under these names.
    const ts = require(`@Worlds/_base/tileset/${basename(t.source)}`);
    return (ts.tiles ?? []).filter(o => o.properties?.some(p => p.name === 'ge_collide' && p.value)).map(o => t.firstgid + o.id);
  });
  const blocking = new Set(collide);
  const tiles = master.layers.filter(l => l.data);
  const ground = tiles.slice(0, tiles.findIndex(l => l.name === 'ground') + 1);

  expect(new Set(flyPoints.map(p => p.flag)).size).toBe(flyPoints.length);
  const boxOf = o => ({ x: o.x / size, y: (o.gid ? o.y - o.height : o.y) / size, w: (o.width || size) / size, h: (o.height || size) / size });
  const covers = (o, { x, y }) => { const b = boxOf(o); return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; };
  const sees = (o, { x, y }) => {
    const b = boxOf(o);
    const reach = Number(o.properties?.find(p => p.name === 'seen-radius')?.value ?? 0);
    return o.type === 'trainer' && (x === b.x || y === b.y) && Math.abs(x - b.x) + Math.abs(y - b.y) <= reach;
  };
  const water = tiles.find(l => l.name === 'water');
  for (const { flag, zone, map, x, y, route } of flyPoints) {
    const cell = { x, y: y + MERGED_ROWS_UP };
    if (route) {
      expect([flag, map, water.data[cell.y * width + cell.x]]).toEqual([flag, 'KantoWorld', 0]);
      expect([flag, objects('interactions').filter(o => covers(o, cell) || sees(o, cell)).map(o => o.name || o.type)]).toEqual([flag, []]);
    }
    const door = objects('interactions').find(o => o.type === 'warp' && o.x === cell.x * size && o.y === (cell.y - 1) * size);
    const variant = door?.properties.find(p => p.name === 'warp-variant')?.value;
    if (!route) expect({ flag, map, leadsTo: variant ? `visited_${FLAG_NAMES[variant] ?? variant}` : door?.name })
      .toEqual({ flag, map: 'KantoWorld', leadsTo: OTHER_DOORS[flag] ?? flag });
    expect([flag, ground.filter(l => blocking.has(l.data[cell.y * width + cell.x] & 0x1fffffff)).map(l => l.name)]).toEqual([flag, []]);
    expect(flags).toHaveProperty(flag);
    if (!zone) continue;
    const box = objects('maps').find(o => o.name === zone);
    const [dx, dy] = [(cell.x + 0.5) * size - box.x, (cell.y + 0.5) * size - box.y];
    const within = box.polygon ? pointInPolygon(dx, dy, box.polygon) : dx > 0 && dx < box.width && dy > 0 && dy < box.height;
    expect([flag, within]).toEqual([flag, true]);
  }
});

// Trainers who battle as a pair (docs/map_building.md "Double battles") name each other, on the same map, and one leads.
test('double-battle partners name each other', () => {
  const wrong = [];
  let pairs = 0;
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const trainers = map.layers.filter(l => l.type === 'objectgroup' && l.name === 'interactions')
      .flatMap(l => l.objects).filter(o => o.type === 'trainer');
    for (const t of trainers) {
      const name = prop(t, 'double-partner');
      if (!name) continue;
      const other = trainers.find(o => o.name === name);
      if (prop(other, 'double-partner') !== t.name) wrong.push(`${file} ${t.name}: ${name} doesn't name them back`);
      if (!!prop(t, 'double-lead') === !!prop(other, 'double-lead')) wrong.push(`${file} ${t.name}: one of them leads`);
      if (prop(t, 'double-lead')) pairs++;
    }
  }
  expect(wrong).toEqual([]);
  expect(pairs).toBeGreaterThanOrEqual(8);
});

// Celadon Gym's floor once had a wall under it, so nobody could move from the door.
test('Celadon Gym can be walked from its door to Erika once a tree is CUT, but not through its plants', () => {
  const map = JSON.parse(readFileSync(resolve(dir, 'celadon_gym.json'), 'utf8'));
  const tilesets = map.tilesets.map(t => ({
    first: t.firstgid,
    solid: new Set(JSON.parse(readFileSync(resolve(dir, t.source), 'utf8')).tiles
      .filter(x => x.properties?.some(p => p.name === 'ge_collide' && p.value)).map(x => x.id)),
  })).sort((a, b) => b.first - a.first);
  const solid = gid => { const t = tilesets.find(s => s.first <= gid); return !!t && t.solid.has(gid - t.first); };
  const layers = map.layers.filter(l => l.data && l.name !== 'top');
  const open = (x, y) => layers.some(l => l.data[y * map.width + x]) && !layers.some(l => solid(l.data[y * map.width + x]));
  const objects = map.layers.find(l => l.name === 'interactions').objects.map(o => ({ name: o.name, x: o.x / 32, y: o.y / 32 }));
  const people = objects.filter(o => /^CeladonGym(?!.*(Warp|Sign))/.test(o.name));
  const erika = people.find(o => o.name === 'CeladonGymErika');
  const start = objects.find(o => o.name === 'CeladonCityEntry');
  const reached = (inTheWay) => {
    const seen = new Set([`${start.x},${start.y}`]);
    for (const at of seen) {
      const [x, y] = at.split(',').map(Number);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
        if (open(x + dx, y + dy) && !inTheWay.some(p => p.x === x + dx && p.y === y + dy)) seen.add(`${x + dx},${y + dy}`);
      }
    }
    return seen;
  };
  const before = `${erika.x},${erika.y + 1}`;
  expect(reached(people)).not.toContain(before);
  expect(reached(people.filter(p => !/CutTree/.test(p.name)))).toContain(before);
  expect(open(3, 13)).toBe(false); // a tree
});

// The `vs-screen` option (docs/BattleWiring.md): on for the Gym Leaders, the Elite Four, and every rival and Champion battle.
test('the VS screen is on for the battles that matter, and no others, each with its banner', () => {
  const on = new Map(); // name → banner
  const off = [];
  const read = (file) => {
    const battles = (v, name) => {
      if (!v || typeof v !== 'object') return;
      if (v.propertytype === 'cmd-start_battle' && v.value.type === 'trainer') {
        if (v.value['vs-screen']) on.set(name, v.value['vs-banner-color']); else if (v.value.name === '{rival}') off.push(name);
      }
      Object.values(v).forEach(x => battles(x, name));
    };
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    for (const o of map.layers.flatMap(l => l.objects ?? [])) {
      if (o.type === 'trainer' && o.properties.some(p => p.name === 'vs-screen' && p.value === true)) {
        on.set(o.name, o.properties.find(p => p.name === 'vs-banner-color')?.value);
      }
      battles(o.properties, o.name);
    }
  };
  readdirSync(dir).filter(f => f.endsWith('.json')).forEach(read);
  expect(off).toEqual([]);
  expect(Object.fromEntries(on)).toEqual({
    CeladonGymErika: 'green',
    CeruleanGymMisty: 'navy',
    CeruleanRival: 'yellow',
    ChampionsRoomRivalBattle: 'yellow',
    CinnabarGymBlaine: 'yellow',
    FushsiaGymKoga: 'purple',
    PalletFirstRivalBattle: 'yellow',
    PewterGymBrock: 'yellow',
    PokemonLeagueAgathasRoomAgatha: 'pink',
    PokemonLeagueBrunosRoomBruno: 'green',
    PokemonLeagueLancesRoomLance: 'navy',
    PokemonLeagueLoreleisRoomLorelei: 'purple',
    PokemonTowerRivalBelow: 'yellow',
    PokemonTowerRivalRight: 'yellow',
    Route22RivalEarly: 'yellow',
    Route22RivalLate: 'yellow',
    SSAnneRival: 'yellow',
    SaffronGymSabrina: 'pink',
    SilphCoRival7F: 'yellow',
    VermilionGymSurge: 'yellow',
    ViridianGymGiovanni: 'green',
  });
});

// `can_lose`: the story carries on after a loss. As in FireRed that is OAK's lab only; any later loss is a white-out.
test('only the first rival battle can be lost without a white-out', () => {
  const rivals = {};
  const battles = (v, name) => {
    if (!v || typeof v !== 'object') return;
    if (v.propertytype === 'cmd-start_battle' && v.value.name === '{rival}') (rivals[name] ??= new Set()).add(v.value.can_lose === true);
    Object.values(v).forEach(x => battles(x, name));
  };
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    for (const o of map.layers.flatMap(l => l.objects ?? [])) battles(o.properties, o.name);
  }
  expect(Object.keys(rivals).length).toBeGreaterThan(7);
  expect(Object.keys(rivals).filter(name => rivals[name].has(true))).toEqual(['PalletFirstRivalBattle']);
  expect([...rivals.PalletFirstRivalBattle]).toEqual([true]); // whichever starter
});

// ─── Plain mistakes in the maps ─────────────────────────────────────────────

const everyMap = () => readdirSync(dir).filter(f => f.endsWith('.json'))
  .map(file => ({ file, map: JSON.parse(readFileSync(resolve(dir, file), 'utf8')) }));
const interactions = map => map.layers.filter(l => l.name === 'interactions').flatMap(l => l.objects ?? []);
const propsOf = o => Object.fromEntries((o.properties ?? []).map(p => [p.name, p.value]));

test('no two pick-ups or cut trees share a tile', () => {
  const shared = [];
  for (const { file, map } of everyMap()) {
    const seen = new Map();
    for (const o of interactions(map).filter(q => ['item', 'cutTree'].includes(q.type))) {
      const at = `${Math.floor(o.x / 32)},${Math.floor((o.gid ? o.y - o.height : o.y) / 32)}`;
      if (seen.has(at)) shared.push(`${file} ${at}: ${seen.get(at)} and ${o.name}`);
      seen.set(at, o.name);
    }
  }
  expect(shared).toEqual([]);
});

test('wild Pokémon level ranges run from low to high', () => {
  const wrong = [];
  let checked = 0;
  const walk = (v, file) => {
    if (!v || typeof v !== 'object') return;
    if ('level-range-min' in v || 'level-range-max' in v) {
      checked++;
      if (!(v['level-range-min'] <= v['level-range-max'])) wrong.push(`${file} ${v.species} ${v['level-range-min']}-${v['level-range-max']}`);
    }
    Object.values(v).forEach(x => walk(x, file));
  };
  everyMap().forEach(({ file, map }) => walk(map, file));
  expect(checked).toBeGreaterThan(100);
  expect(wrong).toEqual([]);
});

// A person who waits for a flag nothing sets never comes or goes (Celadon's Rockets stayed after Giovanni left).
test('every flag an only_if waits for is a known one, one a script sets, or a trainer who is there to beat', () => {
  const maps = everyMap();
  const COUNTED = /^(has_item:.+|badge_count|hall_of_fame_count|safari_game)$/; // worked out by the game
  const scripted = new Set();
  const read = (v) => {
    if (!v || typeof v !== 'object') return;
    if (/^cmd-set_/.test(v.propertytype)) scripted.add(v.value.key);
    Object.values(v).forEach(read);
  };
  maps.forEach(({ map }) => read(map));
  const trainers = new Set(maps.flatMap(({ map }) => interactions(map).filter(o => o.type === 'trainer').map(o => o.name)));
  const unknown = [];
  let checked = 0;
  for (const { file, map } of maps) {
    for (const o of interactions(map)) {
      const key = propsOf(o).only_if?.key;
      if (!key) continue;
      checked++;
      const trainer = /^trainer_defeated_(.+)$/.exec(key)?.[1];
      if (trainer ? !trainers.has(trainer) : !(key in flags || scripted.has(key) || COUNTED.test(key))) unknown.push(`${file} ${o.name}: ${key}`);
    }
  }
  expect(checked).toBeGreaterThan(20);
  expect(unknown).toEqual([]);
});

// The rocks that keep Dunsparce Tunnel's two ends apart are a rockBarrier: solid until the National Dex.
test('Dunsparce Tunnel is blocked until the National Dex, then open from end to end', () => {
  const map = JSON.parse(readFileSync(resolve(dir, 'dunsparce_tunnel.json'), 'utf8'));
  const tilesets = map.tilesets.map(t => ({
    first: t.firstgid,
    solid: new Set(JSON.parse(readFileSync(resolve(dir, t.source), 'utf8')).tiles
      .filter(x => propsOf(x).ge_collide).map(x => x.id)),
  })).sort((a, b) => b.first - a.first);
  const solid = gid => { const t = tilesets.find(s => s.first <= gid); return !!t && t.solid.has(gid - t.first); };
  const objects = Object.fromEntries(interactions(map).map(o => [o.name, { x: o.x / 32, y: o.y / 32, w: o.width / 32, h: o.height / 32, ...propsOf(o) }]));
  const rock = objects.DunsparceTunnelRock;
  expect(rock.flag).toBe('national_dex');
  const walks = (dug) => {
    const layers = map.layers.filter(l => l.data && !['middle', 'top', 'sky'].includes(l.name));
    const open = (x, y) => {
      const inRock = x >= rock.x && x < rock.x + rock.w && y >= rock.y && y < rock.y + rock.h;
      const gids = layers.filter(l => !(dug && inRock && l.name === 'ground')).map(l => l.data[y * map.width + x]);
      return gids.some(Boolean) && !gids.some(g => g && solid(g));
    };
    const seen = new Set([`${objects.DunsparceTunnelW0.x},${objects.DunsparceTunnelW0.y}`]);
    for (const at of seen) {
      const [x, y] = at.split(',').map(Number);
      for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) if (open(x + dx, y + dy)) seen.add(`${x + dx},${y + dy}`);
    }
    return seen;
  };
  const far = `${objects.DunsparceTunnelW1.x},${objects.DunsparceTunnelW1.y}`;
  expect(walks(false)).not.toContain(far);
  expect(walks(true)).toContain(far);
});

test('Viridian Forest has FireRed\'s shade', () => {
  const map = JSON.parse(readFileSync(resolve(dir, 'viridian_forest.json'), 'utf8'));
  expect(propsOf(map)['map-settings'].weather_type).toBe('shade');
});

// FRLG's border pattern doesn't line up with the areas' own trees: they were cut in half along the edges, and the paths
// ended at a wall of them (master/maps/frlg_edges.py).
test('the Safari Zone\'s paths run on to the map\'s edge, and its trees are whole there', () => {
  const PAD_X = 20, PAD_Y = 12;
  // The path tiles of each side, by the row (or column) the warps to the next area are in.
  const paths = {
    center: { top: [45, 46], left: [29, 30], right: [27, 28] },
    east: { left: [21, 22, 38, 39] },
    north: { right: [43, 44], bottom: [30, 31, 40, 41, 50, 51] },
    west: { top: [50, 51, 57, 58], right: [38, 39] },
  };
  for (const [area, sides] of Object.entries(paths)) {
    const map = JSON.parse(readFileSync(resolve(dir, `safari_zone_${area}.json`), 'utf8'));
    const { width: w, height: h } = map;
    const cell = (x, y) => map.layers.filter(l => l.data).map(l => l.data[y * w + x]).join();
    const at = { left: (n, d) => cell(PAD_X - d, n), right: (n, d) => cell(w - PAD_X - 1 + d, n), top: (n, d) => cell(n, PAD_Y - d), bottom: (n, d) => cell(n, h - PAD_Y - 1 + d) };
    for (const [side, lines] of Object.entries(sides)) {
      const reach = side === 'left' || side === 'right' ? PAD_X : PAD_Y;
      for (const n of lines) for (let d = 1; d <= reach; d++) expect({ area, side, n, d, tile: at[side](n, d) }).toEqual({ area, side, n, d, tile: at[side](n, 0) });
    }
    // A tree is three tiles wide and two tall: everything past the edges repeats like that.
    const odd = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < PAD_X - 3; x++) if (cell(x, y) !== cell(x + 3, y)) odd.push([x, y]);
      for (let x = w - PAD_X; x < w - 3; x++) if (cell(x, y) !== cell(x + 3, y)) odd.push([x, y]);
    }
    for (let x = PAD_X; x < w - PAD_X; x++) {
      for (let y = 0; y < PAD_Y - 2; y++) if (cell(x, y) !== cell(x, y + 2)) odd.push([x, y]);
      for (let y = h - PAD_Y; y < h - 2; y++) if (cell(x, y) !== cell(x, y + 2)) odd.push([x, y]);
    }
    expect({ area, odd }).toEqual({ area, odd: [] });
  }
});

test('the Safari Zone warden\'s house has its boulder', () => {
  const map = JSON.parse(readFileSync(resolve(dir, 'fuchsia_city_wardens_house.json'), 'utf8'));
  const boulders = map.layers.find(l => l.name === 'interactions').objects.filter(o => o.type === 'strengthBoulder');
  expect(boulders.map(o => [o.x / 32, o.y / 32])).toEqual([[11, 6]]);
});

// Routes 20 and 21 had no sandbars, so FRLG's fishers stood in the sea (master/maps/frlg_sandbars.py).
test('the fishers of Routes 20 and 21 stand on sand', () => {
  const fishers = { 'route20.json': ['Route20Missy', 'Route20Roger'],
    'route21.json': ['Route21NorthRonald', 'Route21NorthWade', 'Route21SouthClaude', 'Route21SouthNolan'] };
  for (const [file, names] of Object.entries(fishers)) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const water = map.layers.find(l => l.name === 'water').data, floor = map.layers.find(l => l.name === 'floor').data;
    const at = map.layers.find(l => l.name === 'interactions').objects.filter(o => names.includes(o.name));
    expect(at.map(o => o.name).sort()).toEqual(names);
    for (const o of at) {
      const i = (o.y / 32) * map.width + o.x / 32;
      expect({ name: o.name, water: water[i], land: floor[i] > 0 }).toEqual({ name: o.name, water: 0, land: true });
    }
  }
});

// Pallet Town rained for good: its map had a weather of its own and the schedule left it out. It left out the Sevii Islands too.
test('no outdoor place has a weather of its own, and each is in the weather schedule once', () => {
  const master = JSON.parse(readFileSync(resolve(dir, '../master/maps/kanto.json'), 'utf8'));
  const places = master.layers.find(l => l.name === 'maps').objects;
  const own = places.filter(o => o.properties?.find(p => p.name === 'map-settings')?.value.weather_type).map(o => o.name);
  expect(own).toEqual([]);
  const scheduled = kantoDef.weatherSchedule.areas.flatMap(a => a.places);
  expect([...scheduled].sort()).toEqual(places.map(o => o.name).sort());
});

test('each Sevii Island has weather of its own', () => {
  const areaOf = place => kantoDef.weatherSchedule.areas.findIndex(a => a.places.includes(place));
  const islands = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'].map(n => `${n}Island`).concat('NavelRock', 'BirthIsland');
  expect(new Set(islands.map(areaOf)).size).toBe(islands.length);
  expect(areaOf('MtEmber')).toBe(areaOf('OneIsland'));
});

// What can be walked on and what is surfed on come from the layers, not the picture: the `water` layer is water whatever
// is drawn over it, and the sea on `floor` can be stood on.
describe.each(['kanto', 'kanto_inside', 'kanto_dungeons'])('land and water in %s.json', (name) => {
  const masters = resolve(__dirname, 'master/maps');
  const map = JSON.parse(readFileSync(resolve(masters, `${name}.json`), 'utf8'));
  const { width, height } = map;
  const props = new Map(); // gid -> { ge_collide, sw_water, ... }
  for (const { firstgid, source } of map.tilesets) {
    const shared = source.split('_base/tileset/')[1]; // another repo's: this one's folder may not have it beside it
    const { tiles = [] } = shared ? require(`@Tileset/${shared}`) : JSON.parse(readFileSync(join(masters, source), 'utf8'));
    for (const t of tiles) props.set(firstgid + t.id, Object.fromEntries((t.properties ?? []).map(p => [p.name, p.value])));
  }
  const gid = (g) => g & 0x1fffffff;
  const has = (g, prop) => !!props.get(gid(g))?.[prop];
  const layers = map.layers.filter(l => l.type === 'tilelayer' && l.name !== 'top' && l.name !== 'sky');
  const data = (layer) => layers.find(l => l.name === layer).data;
  const water = data('water'), floor = data('floor');
  const at = (i) => `${i % width},${Math.floor(i / width)}`;

  // A shore's edge is drawn over water nearly everywhere. A tile drawn mostly on dry land is land, so water under it is
  // a mistake: nobody on foot gets there (the land behind Cinnabar's mansion).
  test('no land has water under it', () => {
    const wet = new Map(), dry = new Map();
    for (const { data: tiles } of layers.filter(l => l.name === 'subground' || l.name === 'ground')) {
      tiles.forEach((g, i) => {
        if (!g || has(g, 'ge_collide') || has(g, 'sw_water') || (!water[i] && has(floor[i], 'sw_water'))) return;
        const cells = water[i] ? wet : dry;
        if (!cells.has(gid(g))) cells.set(gid(g), []);
        cells.get(gid(g)).push(i);
      });
    }
    const drowned = [...wet].filter(([g, cells]) => cells.length < (dry.get(g)?.length ?? 0)).flatMap(([, cells]) => cells.map(at));
    expect(drowned).toEqual([]);
  });

  // The other way round: a surfer would get off and stand on the sea.
  test('no sea that can be reached is floor', () => {
    const blocked = (i) => layers.some(l => l.data[i] && has(l.data[i], 'ge_collide'));
    const open = (i) => i >= 0 && i < width * height && layers.some(l => l.data[i]) && !blocked(i);
    const queue = map.layers.filter(l => l.type === 'objectgroup').flatMap(l => l.objects).filter(o => o.type === 'warp')
      .map(o => Math.floor(o.y / 32) * width + Math.floor(o.x / 32)).flatMap(i => [i, i + width]).filter(open);
    expect(queue.length).toBeGreaterThan(0);
    const seen = new Set(queue);
    while (queue.length) {
      const i = queue.pop();
      for (const n of [i + 1, i - 1, i + width, i - width]) if (!seen.has(n) && open(n)) { seen.add(n); queue.push(n); }
    }
    // The topmost tile underfoot is the floor's own water.
    const sea = [...seen].filter(i => !water[i] && has(floor[i], 'sw_water') && !layers.some(l => l.name !== 'floor' && l.data[i]));
    expect(sea.map(at)).toEqual([]);
  });
});

/** One built map, with its objects' properties by name. */
const built = (file) => {
  const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
  const objects = map.layers.flatMap(l => l.objects ?? [])
    .map(o => ({ ...o, props: Object.fromEntries((o.properties ?? []).map(p => [p.name, p.value])) }));
  return { map, objects };
};

// placeable.js lifts its tiles off its own layer as the map loads. Any drawn on another layer stay on screen, as the spare
// quiz doors beside Cinnabar's gym did.
test('every placeable has its tiles on its own layer', () => {
  const empty = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const { map, objects } = built(file);
    for (const o of objects.filter(p => p.type === 'placeable')) {
      const data = map.layers.find(l => l.name === (o.props.layer ?? 'ground'))?.data ?? [];
      const drawn = Array.from({ length: o.height / 32 }, (_, dy) => Array.from({ length: o.width / 32 },
        (_, dx) => data[(o.y / 32 + dy) * map.width + o.x / 32 + dx])).flat().some(Boolean);
      if (!drawn) empty.push(`${file} ${o.name}`);
    }
  }
  expect(empty).toEqual([]);
});

// The quiz sends a trainer over for a wrong answer; none of them comes by sight.
test('no trainer in Cinnabar\'s gym sees the player', () => {
  const trainers = built('cinnabar_gym.json').objects.filter(o => o.type === 'trainer');
  expect(trainers).toHaveLength(8);
  expect(trainers.filter(o => o.props['seen-radius'] !== 0).map(o => o.name)).toEqual([]);
});

// A warp with a style that has a direction waits for a push that way (warp.js). One without goes off as it is stepped on,
// so a door like that must only be open from below. Ladders, holes and cave mouths are walked onto, as in FireRed.
test('no door or stairs of a building can be walked onto from the side', () => {
  const CAVES = /cave|^mt_|navel_rock|dotted_hole|seafoam|victory_road|tunnel|sevault|tanoby|ruin|island_port/;
  const HOLES = new Set(['PokemonMansionF3Warp3', 'PokemonMansionF3Warp4', 'PokemonMansionF3Warp5', 'PokemonMansionF3Warp6', 'PokemonMansionF3Warp7']);
  const collides = new Map(); // tileset path → ids of its colliding tiles
  const sideways = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json') && !CAVES.test(f))) {
    const { map, objects } = built(file);
    const refs = map.tilesets.filter(t => t.source)
      .map(t => ({ firstgid: t.firstgid, path: resolve(dir, t.source) })).sort((a, b) => b.firstgid - a.firstgid);
    for (const { path } of refs) {
      if (!collides.has(path)) {
        collides.set(path, new Set((JSON.parse(readFileSync(path, 'utf8')).tiles ?? [])
          .filter(t => t.properties?.some(p => p.name === 'ge_collide' && p.value)).map(t => t.id)));
      }
    }
    const tiles = map.layers.filter(l => l.type === 'tilelayer' && l.name !== 'top' && l.name !== 'sky');
    const open = (x, y) => {
      if (x < 0 || x >= map.width || y < 0 || y >= map.height) return false;
      const gids = tiles.map(l => l.data[y * map.width + x] & 0x1fffffff).filter(Boolean);
      return gids.length > 0 && !gids.some((g) => {
        const ts = refs.find(t => t.firstgid <= g);
        return ts && collides.get(ts.path).has(g - ts.firstgid);
      });
    };
    for (const o of objects.filter(w => w.type === 'warp' && w.props.warp && !w.props['warp-style'] && !HOLES.has(w.name))) {
      const x = Math.floor(o.x / map.tilewidth), y = Math.floor(o.y / map.tileheight);
      if (open(x, y) && (open(x - 1, y) || open(x + 1, y))) sideways.push(`${file} ${o.name} (${x}, ${y})`);
    }
  }
  expect(sideways).toEqual([]);
});

// BILL came in on the roof of CINNABAR's POKé MART.
test('nobody a scene brings in arrives on a solid tile', () => {
  const spawns = (value, out = []) => {
    if (!value || typeof value !== 'object') return out;
    if (value.cmd === 'spawn_npc' && value.anchor) out.push(value);
    Object.values(value).forEach(v => spawns(v, out));
    return out;
  };
  let seen = 0;
  const bad = [];
  for (const file of readdirSync(dir).filter(f => f.endsWith('.json'))) {
    const map = JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    const objects = (map.layers ?? []).filter(l => l.type === 'objectgroup').flatMap(l => l.objects);
    const arrivals = spawns(objects);
    if (!arrivals.length) continue;
    const solid = new Set(map.tilesets.flatMap((t) => {
      const tiles = t.source ? JSON.parse(readFileSync(resolve(dir, t.source), 'utf8')).tiles : t.tiles;
      return (tiles ?? []).filter(q => q.properties?.some(p => p.name === 'ge_collide' && p.value)).map(q => t.firstgid + q.id);
    }));
    for (const { anchor, name } of arrivals) {
      const at = objects.find(o => o.name === anchor);
      if (!at) continue;
      seen += 1;
      const i = Math.floor(at.y / 32) * map.width + Math.floor(at.x / 32);
      if (map.layers.some(l => l.type === 'tilelayer' && solid.has(l.data[i] & 0x1fffffff))) bad.push(`${file} ${name} on ${anchor}`);
    }
  }
  expect(seen).toBeGreaterThan(0);
  expect(bad).toEqual([]);
});

// frlg_water.py gives the sea, the shores and the caves' water FireRed's animation. Only the light blue ponds
// (Celadon, Fuchsia, Cerulean Cave…) and the ferries at their piers stand still, as they do there.
describe('the water moves', () => {
  const STILL = {
    gen3_outside: [421, 422, 423, 437, 438, 439, 453, 454, 455, 470],
    caves: [73, 75, 76, 80, 82, 83, 84, 88, 90],
    frlg_extra: [2062, 2063, 2064, 2065, 2066, 2132, 2287, 2288, 2289, 2290, 2291, 2292, 2293, 2294, 2295, 2297, 2298, 2405, 2412,
      2534, 2535, 2536],
  };
  const read = f => JSON.parse(readFileSync(resolve(__dirname, f), 'utf8'));

  test.each(['kanto', 'kanto_dungeons'])('in %s', (name) => {
    const master = read(`master/maps/${name}.json`);
    const sets = [...master.tilesets].sort((a, b) => b.firstgid - a.firstgid).map(({ firstgid, source }) => {
      const id = basename(source, '.json');
      const { tiles = [] } = id in STILL ? require(`@Tileset/${id}.json`) : {};
      return { firstgid, id, ok: new Set([...tiles.filter(t => t.animation).map(t => t.id), ...(STILL[id] ?? [])]) };
    });
    const still = new Set();
    for (const raw of new Set(master.layers.find(l => l.name === 'water').data)) {
      const gid = raw & 0x1fffffff;
      if (!gid) continue;
      const set = sets.find(s => s.firstgid <= gid);
      if (!set.ok.has(gid - set.firstgid)) still.add(`${set.id}:${gid - set.firstgid}`);
    }
    expect([...still]).toEqual([]);
  });

  test.each(['kanto_outside', 'kanto_dungeons'])('in step, and it is water in every frame: %s', (name) => {
    const { tiles } = read(`tilesets/${name}.json`);
    const props = new Map(tiles.map(t => [t.id, !!t.properties?.find(p => p.name === 'sw_water')?.value]));
    const water = tiles.filter(t => t.animation?.length >= 8 && t.animation[0].duration >= 180);
    expect(water.length).toBeGreaterThan(40);
    for (const { id, animation } of water) {
      // Waterfalls keep FireRed's own speed (frlg_water.py's FALL_STEP); the rest move with the mainland's sea.
      const loop = animation[0].duration === 267 ? [267 * 8] : [1440, 2880];
      expect(loop).toContain(animation.reduce((ms, f) => ms + f.duration, 0));
      expect(new Set(animation.map(f => props.get(f.tileid)))).toEqual(new Set([props.get(id)]));
    }
    // Only the waterfalls: the lip and the fall, and both again with a cave's rock beside them.
    const falls = water.filter(t => t.animation[0].duration === 267).length;
    expect(falls).toBe(name === 'kanto_dungeons' ? 4 : 2);
  });
});

// FireRed marks the Hall of Fame's floor as ice for its shine alone; ours slides whoever walks on ice.
test('only Icefall Cave has ice', () => {
  const icy = readdirSync(dir).filter((file) => {
    const map = file.endsWith('.json') && JSON.parse(readFileSync(resolve(dir, file), 'utf8'));
    if (!map) return false;
    const ice = new Set(map.tilesets.flatMap(({ source, firstgid, tiles }) => (
      (source ? JSON.parse(readFileSync(resolve(dir, source), 'utf8')).tiles : tiles) ?? [])
      .filter(t => t.properties?.some(q => q.name === 'sw_slide' && q.value)).map(t => firstgid + t.id)));
    return map.layers.some(l => Array.isArray(l.data) && l.data.some(g => ice.has(g & 0x1fffffff)));
  });
  expect(icy).toEqual(['icefall_cave_bfloor1.json']);
});

// Scripts that add tiles to frlg_extra rewrite it: what frlg_reads.py tagged has to live through that.
test('SILPH CO. 3F\'s laptops can be read', () => {
  const map = JSON.parse(readFileSync(resolve(dir, 'silph_co_floor3.json'), 'utf8'));
  const reads = new Map(map.tilesets.flatMap(({ source, firstgid, tiles }) => (
    (source ? JSON.parse(readFileSync(resolve(dir, source), 'utf8')).tiles : tiles) ?? [])
    .map(t => [firstgid + t.id, t.properties?.find(q => q.name === 'sw_read')?.value])));
  for (const x of [5, 15]) {
    const at = map.layers.filter(l => Array.isArray(l.data)).map(l => reads.get(l.data[12 * map.width + x] & 0x1fffffff));
    expect(at).toContain('computer');
  }
});
