// Maps that stand for several places (master/maps/frlg_shared.py): each door names a variant, and in it there is a spot
// to arrive at and exactly one way out of every warp tile.
import { readFileSync } from 'fs';
import { resolve } from 'path';

const dir = resolve(__dirname, 'maps');
const index = readFileSync(resolve(__dirname, 'index.js'), 'utf8');
const files = Object.fromEntries([...index.matchAll(/^import (\w+)Map from '\.\/maps\/([^']+\.json)';/gm)].map(m => [m[1], m[2]]));
const maps = Object.fromEntries(Object.entries(files).map(([k, f]) => [k, JSON.parse(readFileSync(resolve(dir, f), 'utf8'))]));
const SHARED = ['KantoSeviiHouse', 'KantoSeviiHarbor', 'KantoNavelRockPath1', 'KantoNavelRockPath2', 'KantoSSAnneF1Cabin', 'KantoSSAnneF2Cabin'];
const objects = map => map.layers.flatMap(l => l.objects ?? []);
const prop = (o, name) => o.properties?.find(p => p.name === name)?.value;
const variantsOf = key => prop(maps[key], 'map-settings').variants.map(v => v.value);
const inVariant = (o, variant) => { const only = prop(o, 'only_if'); return only?.type !== 'variant' || only.value.some(v => v.value === variant); };

/** Every way into a map, by warp or by a script's `warp_player`: `{ map, spot, variant }`. */
const ways = Object.values(maps).flatMap(map => objects(map).flatMap((o) => {
  const found = o.type === 'warp' ? [{ map: prop(o, 'warp'), spot: prop(o, 'warp-location'), variant: prop(o, 'warp-variant') }] : [];
  JSON.stringify(o.properties ?? [], (k, v) => {
    if (v?.cmd === 'warp_player') found.push({ map: v.map, spot: v.anchor, variant: v.variant });
    return v;
  });
  return found;
}));

test.each([['KantoPokemonCenter', 'Pokémon Center'], ['KantoPokeMart', 'Poké Mart']])('%s: every town\'s has its name', (key, kind) => {
  const into = [...new Set(ways.filter(w => w.map === key).map(w => w.variant))].filter(v => v && v !== 'null');
  expect(into.length).toBeGreaterThan(5);
  const names = Object.fromEntries(variantsOf(key).map(v => [v.variant, v.name]));
  expect(into.filter(v => !names[v]?.endsWith(` ${kind}`))).toEqual([]);
  expect(names.viridian).toBe(`Viridian ${kind}`);
});

test.each(SHARED)('%s: each variant is entered by a spot it has, named, and left by one warp a tile', (key) => {
  const variants = variantsOf(key);
  expect(new Set(variants.map(v => v.name)).size).toBe(variants.length);
  const into = ways.filter(w => w.map === key);
  expect([...new Set(into.map(w => w.variant))].sort()).toEqual(variants.map(v => v.variant).sort());
  const spots = objects(maps[key]).filter(o => o.type === 'warpLocation').map(o => o.name);
  expect(into.filter(w => !spots.includes(w.spot))).toEqual([]);
  for (const { variant } of variants) {
    const warps = objects(maps[key]).filter(o => o.type === 'warp' && inVariant(o, variant));
    expect(warps.length).toBeGreaterThan(0);
    expect(new Set(warps.map(o => `${o.x},${o.y}`)).size).toBe(warps.length);
  }
});

test('every way leads to a map there is', () => {
  const gone = ways.filter(w => w.map && w.map !== '_lastmap_' && w.map.startsWith('Kanto') && w.map !== 'KantoWorld' && !maps[w.map]);
  expect(gone).toEqual([]);
});
