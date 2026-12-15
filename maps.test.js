// Kanto's built maps (maps/*.json): every interaction object sits on the tile grid. The player's Z finds a static
// interactable by an exact tile match (Player.handleInteractables), so a sign one pixel off the grid (Pallet Town's,
// at y 289) could never be read. Lights are left out: a glow is placed by the pixel.
import { readdirSync, readFileSync } from 'fs';
import { resolve } from 'path';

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
        if (hit) blocked.push(`${file} ${o.name} (${x}, ${y}) on ${hit.name}`);
      }
    }
  }
  expect(blocked).toEqual([]);
});
