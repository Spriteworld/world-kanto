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

describe('mart stock', () => {
  const towns = readdirSync(mapsDir).filter(f => f.endsWith('.json'))
    .flatMap(f => JSON.parse(readFileSync(resolve(mapsDir, f), 'utf8')).layers ?? []).flatMap(l => l.objects ?? [])
    .map(o => Object.fromEntries((o.properties ?? []).map(p => [p.name, p.value])))
    .filter(p => p.warp === 'KantoPokeMart').map(p => p['warp-variant']);

  test('every town\'s mart has its own', () => {
    expect(towns).toContain('viridian');
    expect(towns.filter(t => !kantoItems.martStock[t])).toEqual([]);
  });

  test.each(Object.entries(kantoItems.martStock))('%s sells registered items', (_town, stock) => {
    expect(stock.filter(id => !itemIds.has(id))).toEqual([]);
  });

  test('the DEPARTMENT STORE\'s five clerks sell registered items', () => {
    const sold = {};
    const walk = layers => layers.forEach((l) => {
      if (l.layers) walk(l.layers);
      for (const o of l.objects ?? []) {
        const items = JSON.stringify(o.properties ?? []).match(/"items":"([^"]+)"/)?.[1];
        const clerk = o.type === 'npc' && o.name.match(/^CeladonCityDepartmentStore(.*Clerk.*)$/)?.[1];
        if (clerk && items) sold[clerk] = items.split(',');
      }
    });
    for (const file of readdirSync(mapsDir).filter(f => /^celadon_city_department_store_.*\.json$/.test(f))) {
      walk(JSON.parse(readFileSync(resolve(mapsDir, file), 'utf8')).layers ?? []);
    }
    expect(Object.fromEntries(Object.entries(sold).map(([k, v]) => [k, v.length])))
      .toEqual({ F2ClerkItems: 13, F2ClerkTMs: 6, F4Clerk: expect.any(Number), F5ClerkXItems: 7, F5ClerkVitamins: 6 });
    expect(Object.values(sold).flat().filter(id => !itemIds.has(id))).toEqual([]);
  });

  test('a mart sells all that the marts before it do, in the same order', () => {
    const { viridian_oaks_parcel: _parcel, ...stock } = kantoItems.martStock;
    const all = Object.values(stock);
    for (let i = 1; i < all.length; i++) expect(all[i].filter(id => all[i - 1].includes(id))).toEqual(all[i - 1]);
    expect(stock.saffron).toEqual(expect.arrayContaining(['poke_ball', 'great_ball', 'potion', 'antidote', 'hyper_potion', 'full_heal']));
    expect(stock.viridian).not.toContain('great_ball');
  });

  test('so do the clerks with a list of their own', () => {
    const sells = (file, name) => JSON.stringify(JSON.parse(readFileSync(resolve(mapsDir, file), 'utf8')).layers
      .flatMap(l => l.objects ?? []).find(o => o.name === name).properties).match(/"items":"([^"]+)"/)[1].split(',');
    const { lavender, seven_island: last } = kantoItems.martStock;
    expect(sells('celadon_city_department_store_floor2.json', 'CeladonCityDepartmentStoreF2ClerkItems')).toEqual(lavender);
    expect(sells('indigo_plateau_pokemon_center_floor1.json', 'IndigoPlateauPokemonCenterF1Clerk')).toEqual(last);
    expect(sells('trainer_tower_lobby.json', 'TowerClerk')).toEqual(last);
  });

  test('Viridian sells no Great Balls', () => {
    expect(kantoItems.martStock.viridian).toEqual(['poke_ball', 'potion', 'antidote', 'parlyz_heal']);
  });
});

test('hidden items aren\'t drawn, as in the games', () => {
  const hidden = [];
  const walk = (layers) => layers.forEach((l) => {
    if (l.layers) walk(l.layers);
    for (const o of l.objects ?? []) {
      const props = Object.fromEntries((o.properties ?? []).map(p => [p.name, p.value]));
      if (o.type === 'item' && props.hidden) hidden.push({ name: o.name, invisible: props.invisible });
    }
  });
  for (const file of readdirSync(mapsDir).filter(f => f.endsWith('.json'))) {
    walk(JSON.parse(readFileSync(resolve(mapsDir, file), 'utf8')).layers ?? []);
  }
  expect(hidden.length).toBeGreaterThanOrEqual(182);
  expect(hidden.filter(o => o.invisible !== true)).toEqual([]);
});
