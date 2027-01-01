import {
  test, expect, launch, press, texts, inputOn, storeState, talkTo, readAll, teleport, face, clearEvents, player, mapKey,
  isFree, playBattle, STRONG,
} from '@e2e/fixtures.js';

// Celadon's Game Corner (worlds/kanto/master/maps/frlg_gamecorner.py): coins, the slot machines, the prizes, and the
// poster that hides the stairs to the ROCKET HIDEOUT.

const CORNER = 'scene:KantoCeladonCityGameCorner';
const coins = page => page.evaluate(() => window.__sw.store.state.game.coins);
const addCoins = (page, n) => page.evaluate((c) => { window.__sw.store.commit('game/ADD_COINS', c); }, n);
const slots = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene('SlotMachineScene');
  return s?.sys.isActive() ? s.slots.state : null;
});

/** Stand at a tile, facing `dir`, and press Z. */
async function use(page, x, y, dir) {
  await teleport(page, x, y);
  await face(page, dir);
  await clearEvents(page);
  await press(page, 'z');
}

/** Read up to the menu under the text with `text`, then choose the item `down` places below the first. */
async function choose(page, text, down = 0) {
  const menuUp = () => page.evaluate((t) => {
    const e = window.__swEvents;
    const at = e.findLastIndex(x => x.name === 'textbox-changedata');
    return at >= 0 && String(e[at].arg).includes(t) && e.findLastIndex(x => x.name === 'textbox-intercept') > at;
  }, text);
  await expect.poll(async () => {
    if (await menuUp()) return true;
    await press(page, 'z');
    await page.waitForTimeout(200);
    return menuUp();
  }, { timeout: 30_000, intervals: [100] }).toBe(true);
  await page.waitForTimeout(200);
  for (let i = 0; i < down; i++) await press(page, 'ArrowDown');
}

test('the Coin Case, from the man in the Restaurant', async ({ page }) => {
  await launch(page, 'scene:KantoCeladonCityRestaurant');
  await talkTo(page, 'BaldingMan');
  expect(await readAll(page)).toContain('received a COIN CASE');
  expect(JSON.stringify((await storeState(page)).bag)).toContain('coin_case');
  await talkTo(page, 'BaldingMan');
  expect(await readAll(page)).not.toContain('received a COIN CASE');
});

test('coins: bought, given and found, but only with a Coin Case', async ({ page }) => {
  await launch(page, CORNER, { money: 5000 });
  await use(page, 1, 9, 'left');
  expect(await readAll(page)).toContain('COIN CASE');
  expect(await slots(page)).toBe(null);
  await talkTo(page, 'Fisher');
  await readAll(page);
  expect(await coins(page)).toBe(0);

  await page.evaluate(() => { window.__sw.store.commit('bag/PICKUP', { id: 'coin_case', qty: 1 }); });
  await talkTo(page, 'Fisher');
  await readAll(page);
  expect(await coins(page)).toBe(10);
  await talkTo(page, 'Fisher'); // once only
  await readAll(page);
  expect(await coins(page)).toBe(10);

  await talkTo(page, 'WorkerM');
  await choose(page, 'Would you like to buy some?');
  await page.screenshot({ path: 'test-results/coins-clerk.png' });
  await press(page, 'z');
  await readAll(page);
  expect(await coins(page)).toBe(60);
  expect((await storeState(page)).money).toBe(4000);

  // 100 coins lie at (15,13). Nothing of them is drawn, and nothing is left once they are taken.
  const mark = () => page.evaluate(() => {
    const { game } = window.__sw;
    const { x, y, visible } = [...game.scene.getScene(game.registry.get('map')).characters.values()]
      .find(c => c.x === 15 * 32 && c.y === 13 * 32) ?? {};
    return x == null ? null : { x, y, visible };
  });
  expect(await mark()).toMatchObject({ visible: false });
  for (const [dx, dy, dir] of [[-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']]) {
    if (!await isFree(page, 15 + dx, 13 + dy)) continue;
    await use(page, 15 + dx, 13 + dy, dir);
    break;
  }
  await readAll(page);
  expect(await coins(page)).toBe(160);
  await expect.poll(mark).toBeNull();
});

test('the POKéMON PRINTER looks broken', async ({ page }) => {
  await launch(page, CORNER);
  await use(page, 16, 13, 'right');
  await page.screenshot({ path: 'test-results/pokemon-printer.png' });
  expect(await readAll(page)).toContain('ancient technology');
});

test('a slot machine: bet, stop the reels, leave', async ({ page }) => {
  await launch(page, CORNER, { bag: { coin_case: 1 } });
  await addCoins(page, 50);
  await use(page, 1, 9, 'left');
  await choose(page, 'slot machine');
  await press(page, 'z');
  await expect.poll(() => slots(page), { timeout: 15_000 }).toBe('bet');
  await press(page, 'ArrowDown');
  await expect.poll(() => coins(page)).toBe(49);
  await press(page, 'z');
  await expect.poll(() => slots(page)).toBe('spin');
  // No icon reaches past the bottom of the machine, whatever step of the turn the reels are at.
  const lowest = await page.evaluate(() => new Promise((done) => {
    const s = window.__sw.game.scene.getScene('SlotMachineScene');
    let low = 0;
    let frames = 0;
    const look = () => {
      for (const i of s._icons.flat()) if (i.visible) low = Math.max(low, i.y + i.height / 2);
      if (++frames === 30) { s.events.off('postupdate', look); done(low); }
    };
    s.events.on('postupdate', look);
  }));
  expect(lowest).toBeLessThanOrEqual(160);
  await expect.poll(async () => {
    if (await slots(page) === 'spin') await press(page, 'z');
    return slots(page);
  }, { timeout: 40_000, intervals: [400] }).toBe('bet');
  expect(await coins(page)).toBeGreaterThanOrEqual(49);
  await press(page, 'x');
  await expect.poll(() => slots(page)).toBe('quit');
  await page.waitForTimeout(300);
  await press(page, 'z');
  await expect.poll(() => slots(page)).toBe(null);
  await expect.poll(() => inputOn(page)).toBe(true);
});

test('prizes: a POKéMON, a TM, and not enough coins', async ({ page }) => {
  await launch(page, 'scene:KantoCeladonCityGameCornerPrizeRoom', { bag: { coin_case: 1 }, party: [STRONG] });
  await addCoins(page, 4200);
  const at = { mons: [4, 4], tms: [6, 4], items: [2, 4] }; // across the counter
  const count = (await storeState(page)).party.length;

  const screen = () => page.evaluate(() => {
    const p = window.__sw.game.scene.getScene('OverworldUI')._activePrizeScreen;
    return p && { browsing: p._phase === 'browse', message: p.message };
  });
  const asked = () => page.evaluate(() => !!window.__sw.game.scene.getScene('OverworldUI')._activeChoicePrompt);
  /** Get to the list, look at the first prize, and say YES to it. */
  const pick = async (where, words, shot) => {
    await use(page, ...where, 'up');
    await expect.poll(async () => {
      if ((await screen())?.browsing) return true;
      await press(page, 'z');
      return false;
    }, { timeout: 15_000, intervals: [300] }).toBe(true);
    expect((await screen()).message).toMatch(words);
    await page.waitForTimeout(400);
    await page.screenshot({ path: `test-results/${shot}.png` });
    await press(page, 'z');
    await expect.poll(asked).toBe(true);
    await page.waitForTimeout(300);
    await press(page, 'z');
  };

  await pick(at.mons, /sleep|teleport/i, 'coins-prizes');
  await expect.poll(() => coins(page)).toBe(4020);
  await expect.poll(async () => (await storeState(page)).party.length).toBe(count + 1);
  expect((await storeState(page)).party.at(-1)).toMatchObject({ species: 63, level: 9 });
  await expect.poll(async () => {
    if (await inputOn(page)) return true;
    await press(page, 'x'); // no nickname
    return false;
  }, { timeout: 30_000, intervals: [300] }).toBe(true);

  await pick(at.tms, /freeze/i, 'coins-prizes-tms');
  await expect.poll(() => coins(page)).toBe(20);
  await expect.poll(async () => {
    if (await inputOn(page)) return true;
    await press(page, 'z');
    return false;
  }, { timeout: 15_000, intervals: [300] }).toBe(true);
  expect(JSON.stringify((await storeState(page)).bag)).toContain('tm13_ice_beam');

  await pick(at.items, /flee/i, 'coins-prizes-items');
  await expect.poll(async () => (await screen())?.message).toContain("you'll need more COINS");
  expect(await coins(page)).toBe(20);
  await page.waitForTimeout(300);
  await press(page, 'z');
  await expect.poll(async () => (await screen())?.browsing).toBe(true);
  await press(page, 'x');
  await expect.poll(() => inputOn(page)).toBe(true);
});

test('the grunt runs off, and the poster opens the stairs', async ({ page }) => {
  await launch(page, CORNER, { party: [STRONG] });
  expect(await isFree(page, 15, 2)).toBe(true); // plain floor so far
  await teleport(page, 14, 2);
  await page.keyboard.down('ArrowRight');
  await expect.poll(async () => (await player(page)).x, { timeout: 10_000 }).toBeGreaterThan(14);
  await page.keyboard.up('ArrowRight');
  expect(await mapKey(page)).toBe('KantoCeladonCityGameCorner');
  await page.screenshot({ path: 'test-results/corner-stairs-hidden.png' });

  await talkTo(page, 'Grunt1');
  await expect.poll(async () => {
    if (await page.evaluate(() => window.__swEvents.some(e => e.name === 'battle-start'))) return true;
    await press(page, 'z');
    return false;
  }, { timeout: 20_000, intervals: [300] }).toBe(true);
  expect((await playBattle(page)).result).toMatchObject({ outcome: 'win' });
  const grunt = () => page.evaluate(() => window.__sw.game.scene.getScene('KantoCeladonCityGameCorner')
    .gridEngine.hasCharacter('trainer_CeladonCityGameCornerGrunt1'));
  await expect.poll(async () => {
    if (!await grunt()) return true;
    if (!await inputOn(page)) await press(page, 'z');
    return false;
  }, { timeout: 40_000, intervals: [300] }).toBe(true);
  await expect.poll(() => inputOn(page)).toBe(true);

  await use(page, 11, 2, 'up');
  expect(await readAll(page)).toContain('switch behind the poster');
  await teleport(page, 13, 2);
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/corner-stairs-open.png' });
  await page.keyboard.down('ArrowRight');
  await expect.poll(() => mapKey(page), { timeout: 15_000 }).toBe('KantoRocketHideoutBF1');
  await page.keyboard.up('ArrowRight');
});
