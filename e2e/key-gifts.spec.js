import {
  test, expect, launch, enterAs, teleport, step, playBattle, inputOn, textboxOpen, STRONG, tap,
} from '@e2e/fixtures.js';

// The rival's FAME CHECKER, and the people who talk of the League's people once the player is champion.

const CHAMPION = { defeated_rival_champion: true };
const bag = page => page.evaluate(() => JSON.stringify(window.__sw.store.state.bag));

test('the rival at Cerulean gives the FAME CHECKER after the battle', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoCeruleanCity', { party: [STRONG], flags: { has_pokemon: true, rival_has_squirtle: true } });
  await teleport(page, 23, 7);
  await step(page, 'up').catch(() => {});
  await expect.poll(async () => {
    if (await textboxOpen(page)) await tap(page, 'z');
    return page.evaluate(() => window.__sw.game.scene.isActive('BattleScene'));
  }, { timeout: 40_000 }).toBe(true);
  await playBattle(page);
  await expect.poll(async () => {
    if (await textboxOpen(page)) await tap(page, 'z');
    return inputOn(page);
  }, { timeout: 60_000 }).toBe(true);
  expect(await bag(page)).toContain('fame_checker');
  expect(await page.evaluate(() => window.__sw.store.state.game.gameFlags.got_fame_checker)).toBe(true);
  expect(errors).toEqual([]);
});

for (const [map, variant, name, x, y] of [
  ['KantoFuchsiaCity', null, 'FuchsiaCityLass', 40, 14],
  ['KantoSaffronCity', null, 'SaffronCityCrushGirl', 37, 19],
  ['KantoCeladonCityDepartmentStoreF2', null, 'CeladonCityDepartmentStoreF2Woman', 11, 8],
  ['KantoPokemonCenter', 'lavender', 'PokemonCenterLavenderBaldingMan', 12, 7],
]) {
  test(`${name} is there for a champion only, on a free tile`, async ({ page, errors }) => {
    await launch(page, 'scene:KantoPalletTown');
    const there = async () => (await page.evaluate((n) => {
      const { game } = window.__sw;
      const map = game.scene.getScene(game.registry.get('map'));
      if (!map.gridEngine.hasCharacter(n)) return null;
      const at = map.gridEngine.getPosition(n);
      map.gridEngine.removeCharacter(n);
      return map.gridEngine.isBlocked(at, 'ground') ? 'blocked' : 'free';
    }, name));
    await enterAs(page, map, variant, x, y);
    await page.waitForTimeout(500);
    expect(await there()).toBe(null);
    await page.evaluate(f => window.__sw.store.commit('game/PATCH_FLAGS', f), CHAMPION);
    await enterAs(page, map, variant, x, y);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `test-results/gossip-${name}.png` });
    expect(await there()).toBe('free');
    expect(errors).toEqual([]);
  });
}
