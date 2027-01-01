import { BADGES, test, expect, launch, press, teleport, face, inputOn, step } from '@e2e/fixtures.js';

// Land in the sea south of Pallet Town. Route 21's sandbars (worlds/kanto/master/maps/frlg_sandbars.py): Surf off one, and land on it again.

const SAND = { x: 88, y: 318 }; // in the whole of Kanto: the south edge of the fisher Ronald's sandbar, water below it

const at = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene(window.__sw.game.registry.get('map'));
  const { x, y } = s.gridEngine.getPosition('player');
  return `${x},${y} ${window.__sw.store.state.game.onSurf ? 'surf' : 'foot'}`;
});

test('Route 21: Surf off a sandbar, and land on it again', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld', { bag: { hm03_surf: 1 }, flags: { ...BADGES, has_surf: true } });
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; }); // surfing into one starts a battle
  await teleport(page, SAND.x, SAND.y);
  await face(page, 'down');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/sandbar.png' });
  expect(await at(page)).toBe(`${SAND.x},${SAND.y} foot`);

  await page.evaluate(() => window.__sw.game.events.emit('use-key-item', 'hm03_surf'));
  await expect.poll(() => at(page), { timeout: 20_000 }).toBe(`${SAND.x},${SAND.y + 1} surf`);
  await expect.poll(() => inputOn(page)).toBe(true);
  await page.waitForTimeout(800);

  await press(page, 'ArrowUp');
  await expect.poll(() => at(page), { timeout: 20_000 }).toBe(`${SAND.x},${SAND.y} foot`);
  expect(errors).toEqual([]);
});

test('Cinnabar Island: walk north past the mansion to the end of the land', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld', { flags: { ...BADGES } });
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  await teleport(page, 92, 388);
  for (let y = 387; y >= 381; y--) {
    await step(page, 'up');
    await expect.poll(() => at(page)).toBe(`92,${y} foot`);
  }
  await page.screenshot({ path: 'test-results/cinnabar-north.png' });
  expect(errors).toEqual([]);
});
