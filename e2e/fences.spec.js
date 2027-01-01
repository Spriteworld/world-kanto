import { test, expect, launch, teleport, face, press, waitIdle, player } from '@e2e/fixtures.js';

// Cerulean's fence is made of ledge tiles, with two lamp posts right below it.
test('cerulean: nobody jumps the fence onto the lamps, but its other tiles still work', async ({ page }) => {
  await launch(page, 'scene:KantoCeruleanCity');
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  const down = async (x, y) => {
    await teleport(page, x, y - 1);
    await face(page, 'down');
    await press(page, 'ArrowDown', 250);
    await page.waitForTimeout(600);
    await waitIdle(page);
    const { x: px, y: py } = await player(page);
    return [px, py];
  };
  expect(await down(12, 16)).toEqual([12, 15]);
  expect(await down(25, 18)).toEqual([25, 17]);
  expect(await down(11, 16)).toEqual([11, 17]);
});
