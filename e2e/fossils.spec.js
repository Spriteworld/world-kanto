import { test, expect, launch, press, talkTo, standFacing } from '@e2e/fixtures.js';

// Mt. Moon B2F's two fossils: each is drawn as its own item, and taking one puts it in the bag and leaves neither.

const fossils = page => page.evaluate(() => {
  const { game } = window.__sw;
  const map = game.scene.getScene(game.registry.get('map'));
  return [...map.characters.values()]
    .filter(c => /Fossil$/.test(String(c.config?.name ?? c.config?.id)))
    .map(c => c.texture?.key ?? c.sprite?.texture?.key)
    .sort();
});

for (const [name, item] of [['Dome', 'dome_fossil'], ['Helix', 'helix_fossil']]) {
  test(`the ${name} Fossil looks like one, and can be taken`, async ({ page, errors }) => {
    await launch(page, 'scene:KantoMtMoonBF2', { flags: { 'defeated_trainer_MtMoonBF2Miguel': true } });
    await expect.poll(() => fossils(page)).toEqual(['dome_fossil', 'helix_fossil']);
    await standFacing(page, 13, 7);
    await page.waitForTimeout(500);
    await page.screenshot({ path: `test-results/fossils-${name}.png` });
    await talkTo(page, `MtMoonBF2${name}Fossil`);
    const held = () => page.evaluate(id => Object.values(window.__sw.store.state.bag)
      .some(l => Array.isArray(l) && l.some(e => e.id === id)), item);
    await expect.poll(async () => { await press(page, 'z'); return held(); }, { timeout: 30_000 }).toBe(true);
    await expect.poll(async () => { await press(page, 'z'); return fossils(page); }, { timeout: 30_000 }).toEqual([]);
    expect(errors).toEqual([]);
  });
}
