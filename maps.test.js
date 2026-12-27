// Kanto's built maps (maps/*.json): every interaction object sits on the tile grid. The player's Z finds a static
// interactable by an exact tile match (Player.handleInteractables), so a sign one pixel off the grid (Pallet Town's,
// at y 289) could never be read. Lights are left out: a glow is placed by the pixel.
import { readdirSync, readFileSync } from 'fs';
import { basename, resolve } from 'path';
import flyPoints from './flyPoints.js';
import flags from './flags.js';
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

// FireRed's rooms have a mat three warps wide, and the door outside leads to its middle.
// The Game Corner's is the exception: FireRed's own door leads to its left.
test('a door into a room with a mat three tiles wide leads to the middle of it', () => {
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
    const mat = new Set(objects(map, 'warp').filter(w => w.y > at.y - 1 && w.y <= at.y + 2).map(w => w.x));
    let [left, right] = [at.x, at.x];
    while (mat.has(left - 1)) left--;
    while (mat.has(right + 1)) right++;
    if (right - left !== 2) continue;
    checked++;
    if (at.x !== left + 1) off.push(`${door.name} arrives at x ${at.x} of a mat from ${left} to ${right}`);
  }
  expect(checked).toBeGreaterThan(30);
  expect(off).toEqual([]);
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

// Fly lands below a Pokémon Center's door (home's in Pallet Town): each point must be under the right one, and walkable.
test('every fly point is on open ground below its door, in its own location; a route\'s is clear of grass, objects and trainers', () => {
  const master = JSON.parse(readFileSync(resolve(__dirname, 'master/maps/kanto.json'), 'utf8'));
  const { width, tilewidth: size } = master;
  const MERGED_ROWS_UP = 11; // KantoWorld.masterTile
  const FLAG_NAMES = { route10: 'rock_tunnel' }; // the Center's own script calls it that
  const OTHER_DOORS = { visited_pallet: 'HeroHouseF1Warp', visited_indigo: 'IndigoPlateauPokemonCenterF1W0Door' };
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
    const prop = (o, name) => o?.properties?.find(p => p.name === name)?.value;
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
