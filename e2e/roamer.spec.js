import { test, expect, launch, tap, press, teleport, step, isFree, playBattle, waitBackOnMap, waitForMap } from '@e2e/fixtures.js';

// Kanto's roaming beast (src/utilities/roamer.js, worlds/kanto/roamers.js): Suicune, for a player who chose Charmander.

const beast = page => page.evaluate(() => {
  const r = window.__sw.store.state.game.roamers.kanto_beast;
  return r && { active: r.active, location: r.location, species: r.mon?.species, hp: r.mon?.hp ?? null };
});
const put = (page, location) => page.evaluate(l =>
  window.__sw.store.commit('game/SET_ROAMER', { id: 'kanto_beast', location: l }), location);
/** A location of the merged map, in tiles. */
const area = (page, name) => page.evaluate((n) => {
  const l = window.__sw.game.scene.getScene('KantoWorld').mapPlugins.encounter._locations.find(o => o.name === n);
  return { x: l.x / 32, y: l.y / 32, w: l.width / 32, h: l.height / 32 };
}, name);
const QUICK = { species: 143, level: 60, moves: [{ id: 98, pp: 30, ppUps: 0 }] };

/** Kanto after the Champion: the beast starts at the first warp. */
const start = async (page) => {
  await launch(page, 'scene:KantoWorld', { party: [QUICK], flags: { defeated_rival_champion: true, rival_has_squirtle: true, has_pokemon: true, has_pokedex: true, national_dex: true, oak_visited_pallet: true } });
  await page.evaluate(() => {
    const { game } = window.__sw;
    game.config.debug.noEncounters = true;
    game.scene.getScene('KantoWorld').scene.start('KantoWorld', {});
  });
  await expect.poll(() => beast(page)).not.toBeUndefined();
  await waitForMap(page, 'KantoWorld');
};

/** On Route 1's grass, the wild Pokémon that comes is the beast (Sweet Scent's roll, until it is). */
const meet = async (page) => {
  const tile = await page.evaluate(() => {
    const enc = window.__sw.game.scene.getScene('KantoWorld').mapPlugins.encounter;
    const t = enc.encounterTiles.find(e => enc._locationAt(e)?.name === 'Route1');
    return { x: t.x, y: t.y };
  });
  await teleport(page, tile.x, tile.y);
  await put(page, 'KantoRoute1');
  const tries = await page.evaluate((t) => {
    const { game } = window.__sw;
    const enc = game.scene.getScene('KantoWorld').mapPlugins.encounter;
    for (let i = 1; i <= 200; i++) {
      const b = enc.sweetScentBattle(t);
      if (b?.meta.roamer) { game.events.emit('battle-start', b); return i; }
    }
    return 0;
  }, tile);
  expect(tries).toBeGreaterThan(0);
};

test('after the Champion it roams, and moves when the player walks over a border', async ({ page, errors }) => {
  await start(page);
  expect(await beast(page)).toMatchObject({ active: true, species: 245 });
  const town = await area(page, 'PalletTown');
  let x = null;
  for (let i = town.x; i < town.x + town.w && x === null; i++) {
    if (await isFree(page, i, town.y) && await isFree(page, i, town.y - 1) && await isFree(page, i, town.y + 1)) x = i;
  }
  expect(x).not.toBeNull();
  await teleport(page, x, town.y + 1);
  await put(page, 'KantoRoute13');
  await step(page, 'up');
  expect((await beast(page)).location).toBe('KantoRoute13');
  await step(page, 'up');
  expect((await beast(page)).location).not.toBe('KantoRoute13');
  expect(errors).toEqual([]);
});

test('it flees with the damage it took, and is somewhere else', async ({ page, errors }) => {
  await start(page);
  await meet(page);
  const { result } = await playBattle(page);
  expect(result.outcome).toBe('fled');
  await waitBackOnMap(page);
  const after = await beast(page);
  expect(after).toMatchObject({ active: true, species: 245, hp: result.roamer.hp });
  expect(after.location).not.toBe('KantoRoute1');

  // The Pokédex has seen it, and knows where it is.
  await put(page, 'KantoRoute13');
  await press(page, 'Enter');
  const items = () => page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').pauseMenu._activeItems().map(i => i.key));
  await expect.poll(items).toContain('pokedex');
  const down = (await items()).indexOf('pokedex');
  for (let i = 0; i < down; i++) await tap(page, 'ArrowDown');
  await tap(page, 'z');
  const shown = () => page.evaluate(() => {
    const s = window.__sw.game.scene.getScene('OverworldUI').pauseMenu.pokedexScreen;
    s._open(s.contents().find(i => i.id === 'abc')); // the Pokémon seen
    s.cursor = s.rows.findIndex(e => e.nat_dex_id === 245);
    s.focus = 'entry';
    s.page = 5; // AREA
    s.rebuild();
    return s._root.list.map(o => o.text).filter(Boolean);
  });
  await expect.poll(shown).toContain('ROUTE 13');
  await page.screenshot({ path: 'test-results/roamer-area.png' });
  expect(errors).toEqual([]);
});

test('beaten, it is gone', async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const { store } = window.__sw;
    const { mon } = store.state.game.roamers.kanto_beast;
    store.commit('game/SET_ROAMER', { id: 'kanto_beast', mon: { ...mon, hp: 1 } });
  });
  await meet(page);
  const { result } = await playBattle(page);
  expect(result.outcome).toBe('win');
  await waitBackOnMap(page);
  expect(await beast(page)).toMatchObject({ active: false, location: null });
});
