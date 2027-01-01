import {
  test, expect, launch, enterAs, setFlags, storeState, waitForMap, mapKey, player, step, teleport, talkTo, findObjects,
  readAll, press, face, clearEvents, textboxOpen, playBattle, inputOn, STRONG,
} from '@e2e/fixtures.js';

// The Sevii Islands (worlds/kanto/master/maps/frlg_sevii.py): the ferry from VERMILION CITY to ONE ISLAND and back, and
// MOLTRES on MT. EMBER's summit.

const LEAD = { species: 25, level: 30 };
const warpTo = async (page, name) => (await findObjects(page, 'warp')).find(o => o.name === name);
/** Talk to a sailor from the tile above: the one below is the gangway. */
const askSailor = async (page, name) => {
  const { x, y } = (await findObjects(page, 'npc')).find(o => o.name === name);
  await teleport(page, x, y - 1);
  await face(page, 'down');
  await clearEvents(page);
  await press(page, 'z');
};
/** Say yes to whoever is talking until the next map is up. */
const yesUntil = async (page, map) => {
  await expect.poll(async () => {
    if (await mapKey(page) !== map) await press(page, 'z');
    return mapKey(page);
  }, { timeout: 40_000, intervals: [300] }).toBe(map);
  await waitForMap(page, map);
};

test('the ferry goes from VERMILION to ONE ISLAND and back, once BILL\'s errand is done', async ({ page, errors }) => {
  await launch(page, 'scene:KantoVermilionCity', { party: [LEAD] });
  await askSailor(page, 'VermilionCityFerrySailor');
  expect(await readAll(page)).toMatch(/S\.S\. ANNE/);
  expect(await mapKey(page)).toBe('KantoVermilionCity');

  await setFlags(page, { has_volcanobadge: true, sevii_started: true, sevii_detour_finished: true });
  await askSailor(page, 'VermilionCityFerrySailor');
  await yesUntil(page, 'KantoSeviiHarbor');
  await expect.poll(() => inputOn(page)).toBe(true);

  await askSailor(page, 'OneIslandHarborSailor');
  await yesUntil(page, 'KantoWorld');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('MOLTRES is on MT. EMBER\'s summit, and gone once beaten', async ({ page, errors }) => {
  await launch(page, 'scene:KantoMtEmberSummit', { party: [STRONG] });
  await talkTo(page, 'MtEmberSummitMoltres');
  await expect.poll(() => textboxOpen(page)).toBe(true);
  await press(page, 'z'); // its cry
  await playBattle(page);
  await expect.poll(() => page.evaluate(() => window.__sw.store.state.game.gameFlags.hide_moltres)).toBe(true);
  expect(errors).toEqual([]);
});

/** An arrow warp takes the player once they walk on from it: hold the key until `there` says they've arrived. */
const arrow = async (page, key, there) => {
  await page.keyboard.down(key);
  await expect.poll(async () => there((await player(page)).y), { timeout: 20_000 }).toBe(true);
  await page.keyboard.up(key);
  await expect.poll(() => inputOn(page)).toBe(true);
};

test('KINDLE ROAD leads up to MT. EMBER and down again', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld', { party: [LEAD] });
  const up = await warpTo(page, 'KindleRoadWarp0');
  await teleport(page, up.x, up.y + 1);
  await step(page, 'up');
  const down = await warpTo(page, 'MtEmberWarp0');
  await arrow(page, 'ArrowUp', y => Math.abs(y - down.y) < 6);
  // Back onto the arrow, and on down it.
  await teleport(page, down.x, down.y - 1);
  await step(page, 'down');
  await arrow(page, 'ArrowDown', y => Math.abs(y - up.y) < 6);
  expect(errors).toEqual([]);
});

const leadHp = async page => (await storeState(page)).party[0].hp ?? Infinity;

test('EMBER SPA\'s water heals the party', async ({ page, errors }) => {
  await launch(page, 'scene:KantoEmberSpa', { party: [{ ...LEAD, hp: 1 }] });
  const water = (await findObjects(page, 'trigger')).find(o => o.name === 'EmberSpaHeal');
  await teleport(page, water.x, water.y + 1);
  await step(page, 'up');
  expect(await readAll(page)).toMatch(/perfectly warm/);
  expect(await leadHp(page)).toBeGreaterThan(1);
  expect(errors).toEqual([]);
});

test('ONE ISLAND\'s nurse heals the party and is where a white-out ends', async ({ page, errors }) => {
  await launch(page, 'scene:KantoOneIslandPokemonCenterF1', { party: [{ ...LEAD, hp: 1 }] });
  const nurse = (await findObjects(page, 'npc')).find(o => o.name === 'OneIslandPokemonCenterF1NurseJoy');
  await teleport(page, nurse.x, nurse.y + 2); // across the counter
  await face(page, 'up');
  await clearEvents(page);
  await press(page, 'z');
  expect(await readAll(page)).toMatch(/Hello, and welcome/);
  expect(await leadHp(page)).toBeGreaterThan(1);
  expect((await storeState(page)).healLocation.map).toBe('KantoOneIslandPokemonCenterF1');
  expect(errors).toEqual([]);
});

test('the TOWN MAP opens on its ISLANDS tab, on the island the harbor is on', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSeviiHarbor', { bag: { town_map: 1 } });
  await enterAs(page, 'KantoSeviiHarbor', 'four_island', 8, 5);
  await page.evaluate(() => window.__sw.game.events.emit('use-key-item', 'town_map'));
  const map = () => page.evaluate(() => {
    const s = window.__sw.game.scene.getScene('TownMap');
    return s?.sys.isActive() ? { player: s._player?.label, name: s._nameText?.text, page: s._pages[s._page].label } : null;
  });
  await expect.poll(map).toEqual({ player: 'Four Island', name: 'Four Island', page: 'ISLANDS' });
  await page.screenshot({ path: 'test-results/townmap-four-island.png' });
  await press(page, 'x');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(errors).toEqual([]);
});

const settings = page => page.evaluate(() => {
  const { game } = window.__sw;
  const s = game.scene.getScene(game.registry.get('map'));
  return { variant: s.config.variant, bgm: s._mapBgm.own, people: [...s.characters.keys()] };
});

test('NAVEL ROCK\'s stairs are one room by turns, a floor for each variant', async ({ page, errors }) => {
  await launch(page, 'scene:KantoNavelRockPath1', { party: [LEAD] });
  await enterAs(page, 'KantoNavelRockPath1', 'navel_rock_base_path_bf1', 24, 15);
  const variant = async () => (await settings(page)).variant;
  await page.keyboard.down('ArrowDown');
  await expect.poll(variant, { timeout: 20_000 }).toBe('navel_rock_base_path_bf2');
  await page.keyboard.up('ArrowDown');
  await waitForMap(page, 'KantoNavelRockPath2');
  expect((await settings(page)).bgm).toBe('mt_moon');
  expect(errors).toEqual([]);
});

test('an island\'s house has its own people and music, and its door leads back to that island', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoSeviiHouse', { party: [LEAD] });
  await enterAs(page, 'KantoSeviiHouse', 'six_island_house', 4, 6);
  const { bgm, people } = await settings(page);
  expect(bgm).toBe('pewter');
  expect(people).toContain('SixIslandHouseOldMan1');
  expect(people).not.toContain('OneIslandHouse1OldMan1');
  await page.keyboard.down('ArrowDown');
  await expect.poll(() => mapKey(page), { timeout: 60_000 }).toBe('KantoWorld');
  await page.keyboard.up('ArrowDown');
  await waitForMap(page, 'KantoWorld');
  const spot = (await findObjects(page, 'warpLocation')).find(o => o.name === 'SixIslandW2');
  const at = await player(page);
  expect(Math.abs(at.x - spot.x) + Math.abs(at.y - spot.y)).toBeLessThan(3);
  expect(errors).toEqual([]);
});
