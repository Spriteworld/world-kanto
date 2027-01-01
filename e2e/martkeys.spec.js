import { test, expect, launch, press, waitForEvent, teleport, face, enterAs, inputOn, waitForMap, player } from '@e2e/fixtures.js';

// Kanto's Mart Keys rule (worlds/kanto/martKeys.js, src/utilities/martKeys.js): Pewter's key in Viridian Forest, and its door.

test('a key lies on the way to its town', async ({ page, errors }) => {
  await launch(page, 'Test', { gameDef: { roadblocks: { martKeys: true } } });
  await enterAs(page, 'KantoViridianForest', null, 32, 57);
  await face(page, 'left');
  await page.screenshot({ path: 'test-results/mart-key.png' });
  await press(page, 'z');
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/mart-key-got.png' });
  const keys = () => page.evaluate(() => window.__sw.store.state.bag.keyItems.map(i => i.id));
  for (let i = 0; i < 10 && !(await inputOn(page)); i++) { await press(page, 'z'); await page.waitForTimeout(200); }
  await expect.poll(keys).toContain('pewter_mart_key');
});

test('without its key the door stays shut; with it the player goes in', async ({ page, errors }) => {
  await launch(page, 'scene:KantoPewterCity', { gameDef: { roadblocks: { martKeys: true } } });
  const door = await page.evaluate(() => {
    const s = window.__sw.game.scene.getScene('KantoPewterCity');
    const w = s.registry.get('warps').find(({ obj }) => obj.properties.some(p => p.name === 'warp' && p.value === 'KantoPokeMart'));
    return { x: w.x, y: w.y };
  });
  await teleport(page, door.x, door.y + 1);
  await face(page, 'up');
  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(1500);
  await page.keyboard.up('ArrowUp');
  await page.screenshot({ path: 'test-results/mart-locked.png' });
  expect(await waitForEvent(page, 'textbox-changedata')).toMatch(/^The door is locked…\s+It needs the PEWTER MART KEY/);
  expect(await player(page)).toMatchObject({ x: door.x, y: door.y + 1, facing: 'up' });
  for (let i = 0; i < 10 && !(await inputOn(page)); i++) { await press(page, 'z'); await page.waitForTimeout(200); }
  expect(await inputOn(page)).toBe(true);

  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'pewter_mart_key', qty: 1 }));
  await press(page, 'ArrowUp', 300);
  await waitForMap(page, 'KantoPokeMart');
});
