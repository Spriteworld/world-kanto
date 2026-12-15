// Every item Kanto's maps hand out (item balls, hidden items, trainers' held items) is one Kanto registers, so the
// game can name it and file it in a bag pocket.
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import kantoItems from './items.js';

const itemIds = new Set(kantoItems.items.map(e => e.instance.getId()));
const mapsDir = resolve(__dirname, 'maps');

/** Item ids in a map: `item` properties, and `item` keys inside class values (trainer Pokémon). */
function mapItems(json) {
  const found = [];
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== 'object') return;
    if (o.name === 'item' && typeof o.value === 'string') found.push(o.value);
    if (typeof o.item === 'string') found.push(o.item);
    Object.values(o).forEach(walk);
  };
  walk(json);
  return found;
}

const used = new Map();
for (const file of readdirSync(mapsDir).filter(f => f.endsWith('.json'))) {
  for (const id of mapItems(JSON.parse(readFileSync(resolve(mapsDir, file), 'utf8')))) {
    if (id === 'none') continue; // the Game Corner's hidden coins
    if (!used.has(id)) used.set(id, file);
  }
}

test('the maps use some items', () => {
  expect(used.size).toBeGreaterThan(50);
});

test.each([...used])('%s (%s) is registered', (id) => {
  expect(itemIds.has(id)).toBe(true);
});

test('registers all 50 TMs, filed as TMs', () => {
  const tms = kantoItems.items.filter(e => /^tm\d\d_/.test(e.instance.getId()));
  expect(tms).toHaveLength(50);
  expect(tms.every(e => e.instance.category === 'tm')).toBe(true);
});

test('names the valuables and held items', () => {
  const name = id => kantoItems.items.find(e => e.instance.getId() === id)?.instance.getName();
  expect(name('star_piece')).toBe('Star Piece');
  expect(name('macho_brace')).toBe('Macho Brace');
});

test('ids are unique', () => {
  expect(itemIds.size).toBe(kantoItems.items.length);
});
