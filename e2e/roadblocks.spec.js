import {
  test, expect, launch, mapKey, waitForMap, teleport, step, player, findObjects, isFree, enterAs, inputOn, press, newGame, toNewGameRow,
} from '@e2e/fixtures.js';

// Kanto's own rules (worlds/kanto/roadblocks.js): their place in a new game's settings, and what they do to a map.

test('a new game lists Kanto\'s rules last on the Game tab', async ({ page, errors }) => {
  await launch(page, 'Test');
  await page.evaluate(() => {
    const { scene } = window.__sw.game.scene.getScene(window.__sw.game.registry.get('map'));
    scene.stop('OverworldUI');
    scene.start('TitleScreen', { skipIdle: true });
  });
  await expect.poll(() => page.evaluate(() => window.__sw.game.scene.isActive('TitleScreen'))).toBe(true);
  await page.evaluate(() => window.__sw.game.scene.getScene('TitleScreen')._showWizard(2));
  await toNewGameRow(page, 'roadblocks.undergroundPaths');
  expect((await newGame(page)).tab).toBe('Game');
  await press(page, 'ArrowRight');
  await expect.poll(async () => (await newGame(page)).values['roadblocks.undergroundPaths']).toBe(true);
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/roadblocks-newgame.png' });
  await toNewGameRow(page, 'roadblocks.viridianCity');
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/roadblocks-newgame-top.png' });
  expect(errors).toEqual([]);
});

test('a dark cave at Random, with the seed on top of the Randomizer tab: the new game has both', async ({ page, errors }) => {
  await launch(page, 'Test');
  await page.evaluate(() => {
    const { scene } = window.__sw.game.scene.getScene(window.__sw.game.registry.get('map'));
    scene.stop('OverworldUI');
    scene.start('TitleScreen', { skipIdle: true });
  });
  await expect.poll(() => page.evaluate(() => window.__sw.game.scene.isActive('TitleScreen'))).toBe(true);
  await page.evaluate(() => {
    const title = window.__sw.game.scene.getScene('TitleScreen');
    title._showWizard(2);
    title._wizardValues.skipIntro = true;
  });
  await toNewGameRow(page, 'roadblocks.darkMtMoon');
  await press(page, 'ArrowLeft'); // round to Random
  await expect.poll(async () => (await newGame(page)).values['roadblocks.darkMtMoon']).toBe('random');
  await toNewGameRow(page, 'seed');
  const { tab, values } = await newGame(page);
  expect([tab, values.randomizer]).toEqual(['Randomizer', false]);
  await page.waitForTimeout(200);
  await page.screenshot({ path: 'test-results/roadblocks-random.png' });
  await toNewGameRow(page, null);
  await press(page, 'Enter');
  await expect.poll(() => mapKey(page), { timeout: 45_000 }).toMatch(/^Kanto/);
  expect(await page.evaluate(() => [window.__sw.store.state.game.seed, window.__sw.getGameDef().roadblocks.darkMtMoon])).toEqual([values.seed, 'random']);
  expect(errors).toEqual([]);
});

test('a rock is outside the Underground Path, but not on top of whoever comes out', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoUndergroundPathEastEntrance', { gameDef: { owEncounters: false, roadblocks: { undergroundPaths: true } } });
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  await teleport(page, 6, 7);
  await step(page, 'down').catch(() => {}); // the door takes the input away
  if (await mapKey(page) === 'KantoUndergroundPathEastEntrance') await press(page, 'ArrowDown', 400);
  await expect.poll(() => mapKey(page), { timeout: 45_000 }).not.toBe('KantoUndergroundPathEastEntrance');
  await waitForMap(page);
  await expect.poll(() => inputOn(page)).toBe(true);
  const map = await mapKey(page);
  const { x, y } = await player(page);
  expect((await findObjects(page, 'rockSmash')).filter(o => o.x === x && o.y === y)).toHaveLength(1);
  await page.screenshot({ path: 'test-results/roadblocks-door.png' });
  await step(page, 'down');
  expect(await isFree(page, x, y)).toBe(true);

  // Back on the map from somewhere else, it is there.
  await enterAs(page, map, undefined, x, y + 3);
  await page.waitForTimeout(300);
  expect(await isFree(page, x, y)).toBe(false);
  await page.screenshot({ path: 'test-results/roadblocks-rock.png' });
  expect(errors).toEqual([]);
});

test('Mt. Moon is dark', async ({ page, errors }) => {
  await launch(page, 'scene:KantoMtMoonF1', { gameDef: { roadblocks: { darkMtMoon: true } } });
  const { x, y } = await player(page);
  await enterAs(page, 'KantoMtMoonF1', undefined, x, y);
  expect(await page.evaluate(() => window.__sw.game.scene.getScene('KantoMtMoonF1').getMapFlag('can_see', true))).toBe(false);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/roadblocks-dark.png' });
  expect(errors).toEqual([]);
});
