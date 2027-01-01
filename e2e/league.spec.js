import {
  test, expect, launch, setFlags, findObjects, teleport, face, press, clearEvents, readAll, storeState, inputOn, waitForMap, mapKey, talkTo,
} from '@e2e/fixtures.js';

// Indigo Plateau's Pokémon Center (worlds/kanto/master/maps/frlg_league.py): its nurse, its Poké Mart clerk, the woman who guards
// the Elite Four's door and those who come once the Sevii Islands' story is over.

const MAP = 'KantoIndigoPlateauPokemonCenterF1';
/** Press A across the counter from someone: two tiles off, facing them. */
async function across(page, name, dx, dy, dir) {
  const { x, y } = (await findObjects(page, 'npc')).find(o => o.name === name);
  await teleport(page, x + dx, y + dy);
  await face(page, dir);
  await clearEvents(page);
  await press(page, 'z');
}

test('the nurse heals the party and is where a white-out ends', async ({ page, errors }) => {
  await launch(page, `scene:${MAP}`, { party: [{ species: 25, level: 30, hp: 1 }] });
  await across(page, 'IndigoPlateauPokemonCenterF1NurseJoy', 0, 2, 'up');
  expect(await readAll(page)).toMatch(/Hello, and welcome/);
  const { party, healLocation } = await storeState(page);
  expect(party[0].hp ?? Infinity).toBeGreaterThan(1);
  expect(healLocation).toMatchObject({ map: MAP, x: 13, y: 12 });
  await page.screenshot({ path: 'test-results/league-nurse.png' });
  expect(errors).toEqual([]);
});

test('the clerk sells what FireRed\'s does, and what the earlier marts do', async ({ page, errors }) => {
  await launch(page, `scene:${MAP}`, { party: [{ species: 25, level: 30 }] });
  await across(page, 'IndigoPlateauPokemonCenterF1Clerk', 2, 0, 'left');
  const shop = () => page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI')._activeShopMenu?._stock ?? null);
  await expect.poll(() => page.evaluate(() => !!window.__sw.game.scene.getScene('OverworldUI')._activeChoicePrompt)).toBe(true);
  await press(page, 'z'); // BUY
  await expect.poll(shop).toHaveLength(19);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/league-shop.png' });
  await press(page, 'x');
  await expect.poll(() => page.evaluate(() => !!window.__sw.game.scene.getScene('OverworldUI')._activeChoicePrompt)).toBe(true);
  await press(page, 'x');
  await expect.poll(() => inputOn(page)).toBe(true);
  await page.screenshot({ path: 'test-results/league-clerk.png' });
  expect(errors).toEqual([]);
});

/** Open the Center again with these flags: its people are placed as it opens. */
async function reopen(page, flags) {
  await setFlags(page, flags);
  await clearEvents(page);
  await page.evaluate(k => window.__sw.game.scene.getScene(k).scene.restart({}), MAP);
  await page.waitForTimeout(300);
  await expect.poll(() => mapKey(page)).toBe(MAP);
  await waitForMap(page, MAP);
}
const where = (page, name) => page.evaluate((n) => {
  const { game } = window.__sw;
  const ge = game.scene.getScene(game.registry.get('map')).gridEngine;
  return ge.hasCharacter(n) ? ge.getPosition(n) : null;
}, name);

test('the guard stands aside, but shuts the door while LORELEI is away', async ({ page, errors }) => {
  test.setTimeout(180_000); // three loads of the map and four conversations
  const guard = `${MAP.slice(5)}Guard`;
  await launch(page, `scene:${MAP}`, { party: [{ species: 25, level: 30 }] });
  const door = (await findObjects(page, 'warp')).sort((a, b) => a.y - b.y)[0];
  const aside = await where(page, guard);
  expect(aside.x).not.toBe(door.x);
  await talkTo(page, guard);
  expect(await readAll(page)).toMatch(/good luck/i);
  expect(await where(page, `${MAP.slice(5)}BlackBelt`)).toBeNull();

  await reopen(page, { national_dex: true });
  await expect.poll(() => where(page, guard)).toEqual({ x: door.x, y: door.y + 1 });
  await talkTo(page, guard);
  expect(await readAll(page)).toMatch(/closed/i);
  await page.screenshot({ path: 'test-results/league-guard.png' });

  await reopen(page, { sevii_linked: true });
  expect(await where(page, guard)).toEqual(aside);
  await talkTo(page, `${MAP.slice(5)}BlackBelt`);
  expect(await readAll(page)).toMatch(/AGATHA/);
  expect(await where(page, `${MAP.slice(5)}CooltrainerM`)).not.toBeNull();
  await page.screenshot({ path: 'test-results/league-late.png' });
  expect(errors).toEqual([]);
});
