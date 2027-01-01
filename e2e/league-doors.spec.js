import {
  test, expect, launch, isFree, player, teleport, talkTo, playBattle, waitForMap, waitIdle, mapKey, storeState, inputOn, textboxOpen, battleStatus,
  press, texts, STRONG,
} from '@e2e/fixtures.js';

// The Elite Four's doors (worlds/kanto/master/maps/frlg_doors.py): the way in shuts behind the player, and the way on
// is shut until that room's member is beaten in this run of the League.

const room = who => `KantoPokemonLeague${who}sRoom`;
const flag = async (page, key) => (await storeState(page)).flags[key] === true;
const go = (page, key) => page.evaluate((k) => {
  const { game } = window.__sw;
  game.scene.getScene(game.registry.get('map')).scene.start(k);
}, key);
/** What is drawn on a layer at a tile. */
const drawn = (page, x, y, layer = 'ground') => page.evaluate(([tx, ty, l]) => {
  const { game } = window.__sw;
  return game.scene.getScene(game.registry.get('map')).config.tilemap.getTileAt(tx, ty, true, l)?.index ?? -1;
}, [x, y, layer]);

/** Hold up from (x, y) until the game takes over, or for a while: the map it leads to, or the same one. */
async function up(page, x, y) {
  const from = await mapKey(page);
  await teleport(page, x, y);
  await page.waitForTimeout(300);
  await page.keyboard.down('ArrowUp');
  // Let go as the warp starts: a key still held when the next room's walk in ends is one more step.
  await page.waitForFunction(() => window.__sw.game.registry.get('player_input') === false, null, { timeout: 1500 })
    .catch(() => {});
  await page.keyboard.up('ArrowUp');
  await page.waitForTimeout(1500);
  const to = await mapKey(page);
  if (to !== from) await waitForMap(page, to);
  return to;
}

test('LORELEI: the way on opens once she is beaten, and BRUNO\'s way in shuts behind the player', async ({ page, errors }) => {
  test.setTimeout(240_000);
  await launch(page, `scene:${room('Lorelei')}`, { party: [STRONG] });
  expect(await isFree(page, 6, 2)).toBe(false);
  await page.screenshot({ path: 'test-results/league-door-shut.png' });
  expect(await up(page, 6, 3)).toBe(room('Lorelei'));

  await talkTo(page, 'PokemonLeagueLoreleisRoomLorelei');
  await expect.poll(async () => {
    if (await battleStatus(page)) return true;
    if (await textboxOpen(page)) await press(page, 'z');
    return false;
  }, { timeout: 40_000, intervals: [300] }).toBe(true);
  await playBattle(page);
  // Back in the room she speaks at once, before the player can move.
  await expect.poll(async () => await battleStatus(page) === null && await textboxOpen(page), { timeout: 30_000 }).toBe(true);
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'test-results/league-lorelei-speech.png' });
  await expect.poll(async () => {
    if (await textboxOpen(page)) await press(page, 'z');
    return inputOn(page);
  }, { timeout: 30_000, intervals: [300] }).toBe(true);
  await expect.poll(() => flag(page, 'league_lorelei_beaten'), { timeout: 30_000 }).toBe(true);
  await expect.poll(() => isFree(page, 6, 2)).toBe(true);
  // Her line in the battle, and the one she says back in the room.
  const said = (await texts(page)).join('\n');
  expect(said).toMatch(/Go on ahead\./);
  await page.screenshot({ path: 'test-results/league-door-open.png' });

  expect(await up(page, 6, 3)).toBe(room('Bruno'));
  await expect.poll(() => flag(page, 'league_bruno_entered'), { timeout: 20_000 }).toBe(true);
  await waitIdle(page);
  expect(await player(page)).toMatchObject({ x: 6, y: 7 });
  expect(await isFree(page, 6, 2)).toBe(false);
  expect(await drawn(page, 6, 11)).toBeGreaterThan(0);
  await page.screenshot({ path: 'test-results/league-entry-shut.png' });
  expect(errors).toEqual([]);
});

test('LANCE: the player is walked down the corridor, and the way back shuts', async ({ page, errors }) => {
  test.setTimeout(180_000);
  await launch(page, `scene:${room('Agatha')}`, { party: [STRONG], flags: { trainer_defeated_PokemonLeagueAgathasRoomAgatha: true } });
  await go(page, room('Agatha')); // a save from before the doors: she was beaten, so hers is open
  await waitForMap(page, room('Agatha'));
  await expect.poll(() => isFree(page, 6, 2)).toBe(true);
  expect(await up(page, 6, 3)).toBe(room('Lance'));
  await expect.poll(() => flag(page, 'league_lance_entered'), { timeout: 40_000 }).toBe(true);
  await waitIdle(page);
  expect(await player(page)).toMatchObject({ x: 6, y: 10 });
  await expect.poll(() => isFree(page, 6, 14)).toBe(false);
  expect(await isFree(page, 6, 5)).toBe(false);
  await page.screenshot({ path: 'test-results/league-lance.png' });
  expect(errors).toEqual([]);
});

test('a new run of the League shuts them again', async ({ page, errors }) => {
  test.setTimeout(180_000);
  const beaten = { trainer_defeated_PokemonLeagueLoreleisRoomLorelei: true, league_lorelei_beaten: true, league_lorelei_entered: true };
  await launch(page, 'scene:KantoHeroHouseF1', { party: [STRONG], flags: beaten });
  await go(page, room('Lorelei'));
  await waitForMap(page, room('Lorelei'));
  expect(await isFree(page, 6, 2)).toBe(true);
  await go(page, 'KantoIndigoPlateauPokemonCenterF1');
  await waitForMap(page, 'KantoIndigoPlateauPokemonCenterF1');
  await expect.poll(() => flag(page, 'league_lorelei_entered'), { timeout: 20_000 }).toBe(false);
  await page.waitForTimeout(500);
  await go(page, room('Lorelei'));
  await waitForMap(page, room('Lorelei'));
  await expect.poll(() => isFree(page, 6, 2)).toBe(false);
  expect(await flag(page, 'trainer_defeated_PokemonLeagueLoreleisRoomLorelei')).toBe(true);
  expect(errors).toEqual([]);
});
