// The rooms drawn by hand, kept as FireRed's by master/maps/frlg_rooms.py: who is in the shared Mart in each town, and
// no upstairs in any Pokémon Center.
import { readFileSync } from 'fs';
import { resolve } from 'path';

const inside = JSON.parse(readFileSync(resolve(__dirname, 'master/maps/kanto_inside.json'), 'utf8'));
const objects = inside.layers.flatMap(l => l.objects ?? []);
const rooms = Object.fromEntries(inside.layers.find(l => l.name === 'maps').objects.map(o => [o.name, o]));
const prop = (o, name) => o.properties?.find(p => p.name === name)?.value;
const isIn = room => o => o.x >= room.x && o.x < room.x + room.width && o.y >= room.y && o.y < room.y + room.height;

test('each town\'s Poké Mart has its own shoppers, on tiles of their own', () => {
  const people = objects.filter(o => o.type === 'npc').filter(isIn(rooms.PokeMart));
  const byTown = {};
  for (const o of people) {
    const only = prop(o, 'only_if');
    if (only?.type !== 'variant') continue;
    for (const { value } of only.value) (byTown[value] ??= []).push(`${o.x},${o.y}`);
  }
  expect(Object.keys(byTown)).toEqual(expect.arrayContaining(
    ['viridian', 'viridian_oaks_parcel', 'pewter', 'cerulean', 'vermilion', 'lavender', 'fuchsia', 'saffron', 'cinnabar']));
  for (const spots of Object.values(byTown)) expect(new Set(spots).size).toBe(spots.length);
});

test('no Pokémon Center has an upstairs', () => {
  const centers = Object.values(rooms).filter(r => /PokemonCenter/.test(r.name));
  expect(centers.length).toBeGreaterThan(2);
  for (const room of centers) {
    const ways = new Set(objects.filter(o => o.type === 'warp').filter(isIn(room)).map(o => `${prop(o, 'warp')}`));
    expect([...ways].filter(w => /F2$|2F$|^$|undefined|null/.test(w))).toEqual([]);
  }
});

test('Celadon Gym has its trees to cut, and Pewter Gym its guide, once each', () => {
  expect(objects.filter(o => o.type === 'cutTree').filter(isIn(rooms.CeladonGym))).toHaveLength(3);
  expect(objects.filter(o => o.name.startsWith('PewterGymGymGuy'))).toHaveLength(1);
  expect(objects.filter(o => o.type === 'sign').filter(isIn(rooms.PewterGym))).toHaveLength(2);
});
