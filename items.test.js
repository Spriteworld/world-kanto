// Every item Kanto's maps hand out (item balls, hidden items, trainers' held items) is one Kanto registers, so the
// game can name it and file it in a bag pocket.
import { readFileSync, readdirSync } from 'fs';
import { resolve } from 'path';
import kantoItems from './items.js';
import gameDef from './gameDef.js';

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
    if (id === 'coins') continue; // the Game Corner's hidden coins go in the Coin Case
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

test('the shop bonuses are [buy item, quantity, get item, quantity] with items Kanto registers', () => {
  for (const [buy, need, get, qty] of gameDef.shopBonuses) {
    expect(itemIds).toContain(buy);
    expect(itemIds).toContain(get);
    expect(need).toBeGreaterThan(0);
    expect(qty).toBeGreaterThan(0);
  }
});

// A give_item left blank in Tiled gives nothing, while the text after it says the player received something.
test('every give_item in a script says which item', () => {
  const bad = [];
  let count = 0;
  const walk = (node, file) => {
    if (!node || typeof node !== 'object') return;
    if (node.propertytype === 'cmd-give_item') {
      const { item } = node.value;
      count += 1;
      if (!itemIds.has(item?.item ?? item)) bad.push(`${file}: ${JSON.stringify(item)}`);
    }
    Object.values(node).forEach(v => walk(v, file));
  };
  for (const file of readdirSync(mapsDir).filter(f => f.endsWith('.json'))) {
    walk(JSON.parse(readFileSync(resolve(mapsDir, file), 'utf8')), file);
  }
  expect(count).toBeGreaterThan(0);
  expect(bad).toEqual([]);
});
