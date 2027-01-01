import {
  test, expect, launch, press, texts, inputOn, clearEvents, teleport, step, player, playBattle, waitForBattleInput,
  storeState, waitForEvent, talkTo, isFree, face, tap, STRONG,
} from '@e2e/fixtures.js';

// Pokémon Tower's ghosts and the SILPH SCOPE (worlds/kanto/master/maps/frlg_ghosts.py, battle's docs/BattleTypes.md).

const FLOOR = 'KantoPokemonTowerF6';
const at = async (page) => { const p = await player(page); return [p.x, p.y]; };
const quiet = page => page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
const flag = async (page, key) => (await storeState(page)).flags[key];
const seen = (page, id) => page.evaluate(n => !!window.__sw.store.state.pokedex.entries[n]?.seen, id);
const messages = page => page.evaluate(() => window.__sw.game.scene.getScene('BattleScene')?.driver?.log?.all
  ?.filter(e => e.type === 'message').map(e => e.text) ?? []);

/** Keys for RUN, the command menu's last. */
const run = s => (s.screen === 'command' ? ['ArrowDown', 'ArrowRight', 'z'] : ['x']);

/** Read the open texts away until the player can move. */
async function readOn(page) {
  await expect.poll(async () => {
    if (await inputOn(page)) return true;
    await press(page, 'z');
    return inputOn(page);
  }, { timeout: 30_000, intervals: [400] }).toBe(true);
}

/** The fight up to its end, from the texts before it. */
async function battleOn(page) {
  await expect.poll(async () => {
    if (await page.evaluate(() => window.__swEvents.some(e => e.name === 'battle-start'))) return true;
    await press(page, 'z');
    return false;
  }, { timeout: 20_000, intervals: [300] }).toBe(true);
}

/** Onto the ghost's square from above; its battle is up. */
async function meetGhost(page) {
  await teleport(page, 11, 14);
  await clearEvents(page);
  await page.keyboard.down('ArrowDown');
  await expect.poll(() => texts(page), { timeout: 15_000 }).toContainEqual(expect.stringContaining('Be gone'));
  await page.keyboard.up('ArrowDown');
  await press(page, 'z');
  await waitForBattleInput(page);
}

test('without the Silph Scope: nobody can move, and running leads back a step', async ({ page }) => {
  await launch(page, `scene:${FLOOR}`, { party: [STRONG] });
  await quiet(page);
  await meetGhost(page);
  expect(await messages(page)).toEqual(expect.arrayContaining(['The GHOST appeared!', "Darn! The GHOST can't be ID'd!"]));
  await page.screenshot({ path: 'test-results/ghost.png' });
  const { result } = await playBattle(page, { choose: run });
  expect(result.outcome).toBe('run');
  await expect.poll(() => at(page), { timeout: 20_000 }).toEqual([11, 14]);
  expect(await flag(page, 'calmed_marowak_ghost')).toBeFalsy();
  expect(await seen(page, 105)).toBe(false);
});

test('with it, the ghost is a Marowak, and beaten it is gone', async ({ page }) => {
  await launch(page, `scene:${FLOOR}`, { party: [STRONG], bag: { silph_scope: 1 } });
  await quiet(page);
  await meetGhost(page);
  expect(await messages(page)).toEqual(expect.arrayContaining(['The GHOST was MAROWAK!']));
  const { result } = await playBattle(page);
  expect(result.outcome).toBe('win');
  await readOn(page);
  expect((await texts(page)).join()).toContain("CUBONE's mother");
  expect(await flag(page, 'calmed_marowak_ghost')).toBe(true);
  expect(await seen(page, 105)).toBe(true);
  await teleport(page, 11, 14);
  await clearEvents(page);
  await step(page, 'down');
  expect(await at(page)).toEqual([11, 15]);
  expect(await texts(page)).toEqual([]);
});

test('a wild Pokémon in the Tower is a ghost too', async ({ page }) => {
  await launch(page, `scene:${FLOOR}`, { party: [{ species: 16, level: 30, moves: [{ id: 230, pp: 10, ppUps: 0 }] }] });
  await clearEvents(page);
  await page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI')._openPauseMenuAt('team'));
  await page.waitForTimeout(500);
  const labels = () => page.evaluate(() =>
    window.__sw.game.scene.getScene('OverworldUI').pauseMenu.teamScreen.screen?.menu?.items?.map(i => i.label) ?? []);
  await tap(page, 'z');
  await expect.poll(labels).toContain('SWEET SCENT');
  const down = (await labels()).indexOf('SWEET SCENT');
  for (let i = 0; i < down; i++) await tap(page, 'ArrowDown');
  await tap(page, 'z');
  await waitForEvent(page, 'battle-start');
  const { result } = await playBattle(page, { choose: run });
  expect(result.outcome).toBe('run');
  expect(await page.evaluate(() => [92, 93, 104].some(id => window.__sw.store.state.pokedex.entries[id]?.seen))).toBe(false);
});

test('Giovanni goes once beaten, and leaves the Silph Scope', async ({ page }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoRocketHideoutBF4', { party: [STRONG] });
  const there = () => page.evaluate(() => {
    const map = window.__sw.game.scene.getScene('KantoRocketHideoutBF4');
    return { giovanni: map.gridEngine.hasCharacter('trainer_RocketHideoutBF4Giovanni'),
      scope: [...map.characters.values()].some(c => c.config?.item === 'silph_scope') };
  });
  expect(await there()).toEqual({ giovanni: true, scope: false });
  expect(await isFree(page, 20, 5)).toBe(true);
  await talkTo(page, 'BF4Giovanni');
  await battleOn(page);
  expect((await playBattle(page)).result.outcome).toBe('win');
  await expect.poll(async () => {
    if (!(await there()).giovanni) return true;
    if (!await inputOn(page)) await press(page, 'z');
    return false;
  }, { timeout: 40_000, intervals: [300] }).toBe(true);
  await expect.poll(() => inputOn(page), { timeout: 15_000 }).toBe(true);
  expect(await isFree(page, 20, 5)).toBe(false);
  await page.screenshot({ path: 'test-results/silph-scope.png' });
  await teleport(page, 20, 6);
  await face(page, 'up');
  await press(page, 'z');
  await readOn(page);
  expect((await storeState(page)).bag.keyItems.map(i => i.id)).toContain('silph_scope');
});
