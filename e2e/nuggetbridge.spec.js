import {
  test, expect, launch, teleport, face, step, player, playBattle, inputOn, texts, press,
  textboxOpen, battleStatus, talkTo, STRONG, findObjects,
} from '@e2e/fixtures.js';

// Nugget Bridge's last trainer (worlds/kanto/master/maps/frlg_nugget.py): walking past them stops the player, they
// give the NUGGET and their speech, then battle. Also a trainer's sight stopping the player (trainer.js `_engage`), and the
// Bike Shop's money window (`show_money`).

const nuggets = page => page.evaluate(() => Object.values(window.__sw.store.state.bag).flat()
  .find(i => i?.id === 'nugget')?.quantity ?? 0);

/** The tile of a map object. */
const tileOf = async (page, name, type) => (await findObjects(page, type)).find(o => o.name === name);

/** Z through the textbox until the battle starts. */
const talkToBattle = page => expect.poll(async () => {
  if (await battleStatus(page)) return true;
  if (await textboxOpen(page)) await press(page, 'z');
  return false;
}, { timeout: 60_000, intervals: [150] }).toBe(true);

test('the grunt at the end of Nugget Bridge gives the speech and the NUGGET, then battles', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoWorld', { party: [STRONG] });
  const { x, y } = await tileOf(page, 'Route24NuggetTrigger2', 'trigger');
  await teleport(page, x, y + 1);
  await face(page, 'up');
  await step(page, 'up').catch(() => {}); // the grunt takes the input away
  await talkToBattle(page);
  const said = (await texts(page)).join('\n');
  expect(said).toMatch(/NUGGET/i);
  expect(said).toMatch(/TEAM ROCKET/i);
  expect(await nuggets(page)).toBe(1);

  const end = await playBattle(page);
  expect(end.result.outcome).toBe('win');
  // Their last words, then the player can walk on.
  await expect.poll(async () => {
    if (await textboxOpen(page)) await press(page, 'z');
    return await battleStatus(page) === null && inputOn(page);
  }, { timeout: 40_000, intervals: [250] }).toBe(true);
  expect((await texts(page)).join('\n')).toMatch(/top leader in TEAM ROCKET/);
  const { y: from } = await player(page);
  await step(page, 'up');
  expect((await player(page)).y).toBe(from - 1);
  expect(await nuggets(page)).toBe(1);
  expect(await page.evaluate(() => window.__sw.store.state.game.gameFlags.trainer_defeated_Route24Grunt)).toBe(true);
});

test('a trainer who sees the player stops them, with the key still held', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld', { party: [STRONG] });
  const trainer = await tileOf(page, 'Route24Cale', 'trainer'); // looks left over the bridge
  await teleport(page, trainer.x - 1, trainer.y + 2);
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => inputOn(page)).toBe(false);
  await page.waitForTimeout(400); // the step they were on
  const at = await player(page);
  await page.waitForTimeout(600);
  expect(await player(page)).toMatchObject({ x: at.x, y: at.y });
  expect(at.y).toBe(trainer.y);
  await page.keyboard.up('ArrowUp');
  await talkToBattle(page);
});

test('the Bike Shop shows the player\'s money while the clerk talks', async ({ page, errors }) => {
  await launch(page, 'scene:KantoCeruleanCityBikeShop', { money: 4321 });
  await page.evaluate(() => { window.__sw.store.commit('bag/RESET'); }); // the test boot puts a BICYCLE in it
  const open = () => page.evaluate(() => !!window.__sw.game.scene.getScene('OverworldUI')._moneyWindow);
  await talkTo(page, 'BikeShopMan');
  await expect.poll(open).toBe(true);
  await expect.poll(async () => { if (await textboxOpen(page)) await press(page, 'z'); return open(); }, { timeout: 20_000 }).toBe(false);
});
