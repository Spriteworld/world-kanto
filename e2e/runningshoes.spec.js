import {
  test, expect, launch, teleport, face, step, player, inputOn, texts, press, textboxOpen, setFlags, findObjects,
  enterAs, STRONG,
} from '@e2e/fixtures.js';

// The RUNNING SHOES (worlds/kanto/master/maps/frlg_running_shoes.py): a new game in Kanto has none, and Prof. Oak's aide
// brings them to Pewter's east side once BROCK is beaten.

const hasShoes = page => page.evaluate(() => window.__sw.store.state.game.gameFlags.has_running_shoes);
const alwaysRun = page => page.evaluate(() => { window.__sw.store.state.game.alwaysRun = true; });
const aides = page => page.evaluate(() => {
  const { game } = window.__sw;
  return game.scene.getScene(game.registry.get('map')).gridEngine.getAllCharacters().filter(id => /^Pewter(Shoes)?Aide$/.test(id));
});
const spot = async page => (await findObjects(page, 'location-anchor')).find(o => o.name === 'AideBlocker');

/** The speed the player walks at with a direction (and `held`) down, back and forth over the same tiles. */
async function speed(page, x, y, held) {
  await teleport(page, x, y);
  await face(page, 'left');
  if (held) await page.keyboard.down(held);
  await page.keyboard.down('ArrowLeft');
  await page.waitForTimeout(500);
  const v = await page.evaluate(() => {
    const { game } = window.__sw;
    return game.scene.getScene(game.registry.get('map')).gridEngine.getSpeed('player');
  });
  await page.keyboard.up('ArrowLeft');
  if (held) await page.keyboard.up(held);
  await page.waitForTimeout(300);
  return v;
}

/** Load Kanto again with the player on a tile, as leaving the GYM does. */
async function comeOut(page, x, y) {
  await enterAs(page, 'KantoWorld', null, x, y);
}

/** Z through everything said until the player can walk. */
const hearOut = page => expect.poll(async () => {
  if (await textboxOpen(page)) await press(page, 'z');
  return !(await textboxOpen(page)) && await inputOn(page);
}, { timeout: 60_000, intervals: [200] }).toBe(true);

test('no running until Oak\'s aide brings the shoes after BROCK', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoWorld', { party: [STRONG], flags: { has_running_shoes: false, has_boulderbadge: false } });
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  const { x, y } = await spot(page);

  expect(await speed(page, x - 2, y + 1, 'x')).toBe(4);
  await alwaysRun(page);
  expect(await speed(page, x - 2, y + 1)).toBe(4);
  expect(await aides(page)).toEqual(['PewterAide']);

  await setFlags(page, { has_boulderbadge: true });
  await comeOut(page, x - 1, y + 2);
  expect(await aides(page)).toEqual(['PewterShoesAide']);
  await face(page, 'right');
  await step(page, 'right').catch(() => {}); // the aide takes the input away
  await expect.poll(() => textboxOpen(page), { timeout: 15_000 }).toBe(true);
  await hearOut(page);
  const said = (await texts(page)).join('\n');
  expect(said).toMatch(/PROF\. OAK's AIDE/);
  expect(said).toMatch(/Press the B Button to run/);
  expect(said).toMatch(/From Mom/);
  expect(await hasShoes(page)).toBe(true);
  expect(await aides(page)).toEqual([]);

  expect(await speed(page, x - 2, y + 1)).toBe(8);
  // Nobody stops the player now, nor when they come back.
  await comeOut(page, x - 1, y + 1);
  expect(await aides(page)).toEqual([]);
  await face(page, 'right');
  await step(page, 'right');
  await step(page, 'right');
  expect(await player(page)).toMatchObject({ x: x + 1, y: y + 1 });
  expect(errors).toEqual([]);
});

test('talking to the aide gives the shoes too', async ({ page, errors }) => {
  test.setTimeout(120_000);
  await launch(page, 'scene:KantoWorld', { party: [STRONG], flags: { has_running_shoes: false, has_boulderbadge: true } });
  const { x, y } = await spot(page);
  await comeOut(page, x - 1, y);
  await face(page, 'right');
  await press(page, 'z');
  await expect.poll(() => textboxOpen(page), { timeout: 15_000 }).toBe(true);
  await hearOut(page);
  expect(await hasShoes(page)).toBe(true);
  expect(await aides(page)).toEqual([]);
  expect(errors).toEqual([]);
});
