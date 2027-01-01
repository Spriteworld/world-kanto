import { test, expect, launch, waitForMap, teleport, inputOn } from '@e2e/fixtures.js';

// Viridian Forest is an `inside` map under the open sky (src/utilities/insideMap.js): ridden into, shaded, and tinted
// by the time of day.

const GATE = 'KantoRoute2ViridianForestSouthEntrance';
const FOREST = 'KantoViridianForest';
/** Ride a way until the next map, and let go at once: Route 2 has ledges below the gate. */
async function rideInto(page, key, map) {
  await expect.poll(() => inputOn(page)).toBe(true);
  await page.keyboard.down(key);
  await page.waitForFunction(m => window.__sw.game.registry.get('map') === m, map, { timeout: 15_000 })
    .finally(() => page.keyboard.up(key));
  await waitForMap(page, map);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(await onBike(page)).toBe(true);
}
const onBike = page => page.evaluate(() => window.__sw.store.state.game.onBike);

test('the bike is ridden through the gate into the shaded forest, which the night tints', async ({ page, errors }) => {
  await launch(page, `scene:${GATE}`, { bag: { bicycle: 1 } });
  await page.evaluate(() => { window.__sw.game.config.debug.forceTimeOfDay = 'day'; });

  // Back in from Route 2, riding.
  await page.evaluate(() => window.__sw.game.events.emit('use-key-item', 'bicycle'));
  await expect.poll(() => onBike(page)).toBe(true);
  await teleport(page, 7, 9);
  await rideInto(page, 'ArrowDown', 'KantoWorld');
  await rideInto(page, 'ArrowUp', GATE);

  await teleport(page, 7, 2);
  await rideInto(page, 'ArrowUp', FOREST);

  const look = () => page.evaluate((key) => {
    const s = window.__sw.game.scene.getScene(key);
    return { weather: s.currentWeatherType, shade: s.shadeFx?.fade, time: s.timeOverlayFx?._currentKey, dark: s.timeOverlayFx?._cur?.alpha };
  }, FOREST);
  await expect.poll(look).toEqual({ weather: 'shade', shade: 1, time: 'day', dark: 0 });
  await page.waitForTimeout(800);
  await page.screenshot({ path: test.info().outputPath('day.png') });
  await page.evaluate(() => { window.__sw.game.config.debug.forceTimeOfDay = 'night'; });
  await expect.poll(look, { timeout: 15_000 }).toEqual({ weather: 'shade', shade: 1, time: 'night', dark: 0.35 });
  await page.screenshot({ path: test.info().outputPath('night.png') });

  // The shade comes off again.
  await page.evaluate((key) => {
    const s = window.__sw.game.scene.getScene(key);
    s.refreshWeather = () => {};
    s.setWeather('none', { duration: 0 });
    window.__sw.game.config.debug.forceTimeOfDay = 'day';
  }, FOREST);
  await expect.poll(async () => (await look()).dark, { timeout: 15_000 }).toBe(0);
  expect((await look()).shade).toBeUndefined();
  await page.screenshot({ path: test.info().outputPath('unshaded.png') });
  expect(errors).toEqual([]);
});
