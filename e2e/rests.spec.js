import { test, expect, launch, enterAs, player, teleport, talkTo, readAll, step, press, mapKey, waitForMap, inputOn, findObjects } from '@e2e/fixtures.js';

// Where the party is healed away from a POKéMON CENTER (worlds/kanto/master/maps/frlg_rests.py), and the S.S. ANNE's stairs.

const PARTY = [{ species: 25, level: 30 }];
const hurt = page => page.evaluate(() => { window.__sw.store.state.party.list[0].hp = 1; });
const hp = page => page.evaluate(() => window.__sw.store.state.party.list[0].hp);

test('the woman in the S.S. ANNE\'s sixth cabin heals the party', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSSAnneF1Corridor', { party: PARTY });
  await enterAs(page, 'KantoSSAnneF1Cabin', 'f1_room6', 2, 3);
  await hurt(page);
  await page.screenshot({ path: 'test-results/rests-ssanne.png' });
  await talkTo(page, 'F1Room6Woman2');
  await readAll(page);
  expect(await hp(page)).not.toBe(1);
  expect(errors).toEqual([]);
});

test('the gentleman in a S.S. ANNE cabin shows a SNORLAX\'s picture with his last words', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSSAnneF2Corridor', { party: PARTY });
  await enterAs(page, 'KantoSSAnneF2Cabin', 'f2_room1', 2, 3);
  const pictures = () => page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').children.list
    .filter(o => o.type === 'Container' && o.visible && o.list.some(c => c.type === 'Image' && /143/.test(c.texture?.key ?? ''))).length);
  await talkTo(page, 'SSAnneF2Room1Gentleman');
  expect(await pictures()).toBe(0);
  await expect.poll(async () => { await press(page, 'z'); return pictures(); }, { intervals: [400] }).toBe(1);
  await page.screenshot({ path: 'test-results/rests-snorlax.png' });
  await readAll(page);
  expect(await pictures()).toBe(0);
  expect(await page.evaluate(() => window.__sw.store.state.pokedex.entries[143])).toMatchObject({ seen: true, caught: false });
  expect(errors).toEqual([]);
});

test('SILPH CO. 9F\'s woman heals the party', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSilphCoF9', { party: PARTY });
  await page.evaluate(() => { window.__sw.game.config.debug.noTrainerSight = true; });
  await hurt(page);
  const name = (await findObjects(page, 'npc')).find(o => JSON.stringify(o.props).includes('heal_party')).name;
  await talkTo(page, name);
  await readAll(page);
  expect(await hp(page)).not.toBe(1);
  expect(errors).toEqual([]);
});

test('POKéMON TOWER 5F\'s purified zone heals once each time it is entered', async ({ page, errors }) => {
  await launch(page, 'scene:KantoPokemonTowerF5', { party: PARTY });
  await page.evaluate(() => { Object.assign(window.__sw.game.config.debug, { noTrainerSight: true, noEncounters: true }); });
  for (let i = 0; i < 2; i++) {
    await teleport(page, 11, 12);
    await hurt(page);
    await step(page, 'up');
    await step(page, 'up');
    await readAll(page);
    expect(await hp(page)).not.toBe(1);
    await step(page, 'down');
  }
  expect(errors).toEqual([]);
});

/** Walk onto stairs and wait for the map they lead to. */
async function takeStairs(page, key, map) {
  await page.keyboard.down(key);
  await page.waitForFunction(() => window.__sw.game.registry.get('player_input') === false);
  await page.keyboard.up(key);
  await expect.poll(() => mapKey(page), { timeout: 20_000 }).toBe(map);
  await waitForMap(page, map);
  await expect.poll(() => inputOn(page), { timeout: 15_000 }).toBe(true);
}

test('the S.S. ANNE\'s stairs put the player on the next ones, down and up again', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSSAnneF1Corridor', { party: PARTY });
  await page.evaluate(() => { window.__sw.game.config.debug.noTrainerSight = true; });
  await teleport(page, 29, 17);
  await takeStairs(page, 'ArrowLeft', 'KantoSSAnneBF1Corridor');
  expect(await player(page)).toMatchObject({ x: 19, y: 3 });
  await takeStairs(page, 'ArrowRight', 'KantoSSAnneF1Corridor');
  expect(await player(page)).toMatchObject({ x: 28, y: 17 });
  await teleport(page, 4, 8);
  await takeStairs(page, 'ArrowLeft', 'KantoSSAnneF2Corridor');
  expect(await player(page)).toMatchObject({ x: 2, y: 2 });
  expect(errors).toEqual([]);
});
