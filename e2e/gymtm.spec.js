import { test, expect, launch, press, talkTo, playBattle, STRONG } from '@e2e/fixtures.js';

// A gym leader's TM: the one the text says was received is in the bag (worlds/kanto items.test.js checks every leader's).
test('beating BROCK puts TM39 in the bag', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoPewterGym', { party: [STRONG] });
  const held = () => page.evaluate(() => Object.values(window.__sw.store.state.bag)
    .some(l => Array.isArray(l) && l.some(e => e.id === 'tm39_rock_tomb')));
  expect(await held()).toBe(false);
  await page.evaluate(() => { window.__sw.game.events.on('battle-start', (p) => { window.__vs = p.meta.vs?.opponent.sprite; }); });
  await talkTo(page, 'PewterGymBrock');
  const inBattle = () => page.evaluate(() => window.__sw.game.scene.isActive('BattleScene'));
  await expect.poll(async () => { if (!await inBattle()) await press(page, 'z'); return inBattle(); }, { timeout: 30_000 }).toBe(true);
  expect(await page.evaluate(() => window.__vs)).toBe('characters/trainer/brock.png'); // his VS screen
  await playBattle(page);
  await expect.poll(async () => { await press(page, 'z'); return held(); }, { timeout: 45_000 }).toBe(true);
  expect(errors).toEqual([]);
});
