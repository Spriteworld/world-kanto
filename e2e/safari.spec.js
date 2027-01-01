import {
  test, expect, launch, press, texts, inputOn, clearEvents, teleport, face, step, player, waitForMap, waitForEvent,
  playBattle, battleStatus, mapKey, waitIdle,
} from '@e2e/fixtures.js';

// The Safari game (src/utilities/safariGame.js): the entrance's scripts, the pause menu, the battles, and its ends.

const ENTRANCE = 'KantoFuchsiaCitySafariZoneEntrance';
const CENTER = 'KantoSafariZoneCenter';
const quiet = page => page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
const game = page => page.evaluate(() => {
  const { safari, money } = window.__sw.store.state.game;
  return JSON.parse(JSON.stringify({ safari, money }));
});
const commit = (page, type, payload) => page.evaluate(([t, p]) => window.__sw.store.commit(t, p), [type, payload]);
const lastText = async page => (await texts(page)).at(-1);
const at = async (page) => { const p = await player(page); return [p.x, p.y]; };

/** Turn the pages of the text saying `text` until its menu opens, then choose the item `down` places below the first. */
async function choose(page, text, down = 0) {
  await expect.poll(() => lastText(page), { timeout: 20_000 }).toContain(text);
  const menuUp = () => page.evaluate(() => {
    const e = window.__swEvents.map(x => x.name);
    return e.lastIndexOf('textbox-intercept') > e.lastIndexOf('textbox-changedata');
  });
  await expect.poll(async () => {
    if (await menuUp()) return true;
    await press(page, 'z');
    return menuUp();
  }, { timeout: 30_000, intervals: [300] }).toBe(true);
  await page.waitForTimeout(200);
  for (let i = 0; i < down; i++) await press(page, 'ArrowDown');
  await press(page, 'z');
}

/** Read away a text without a menu. The next can open in the same tick, so watch the event, not the box. */
async function read(page, text) {
  await expect.poll(() => lastText(page), { timeout: 20_000 }).toContain(text);
  const closed = () => page.evaluate((t) => {
    const e = window.__swEvents;
    const from = e.findLastIndex(x => x.name === 'textbox-changedata' && x.arg.includes(t));
    return e.findIndex((x, i) => i > from && x.name === 'textbox-disable') > 0;
  }, text);
  await expect.poll(async () => {
    if (await closed()) return true;
    await press(page, 'z');
    await page.waitForTimeout(250);
    return closed();
  }, { timeout: 30_000, intervals: [100] }).toBe(true);
}

/** A game under way in the Center area, entered from the counter. */
async function inTheZone(page, { balls = 30, steps = 600 } = {}) {
  await launch(page, `scene:${CENTER}`, { party: [{ species: 1, level: 5 }] });
  await quiet(page);
  await commit(page, 'game/SAFARI_START', { balls, steps, exit: { map: ENTRANCE, x: 4, y: 2, charLayer: 'ground' } });
  await teleport(page, 46, 40);
  await clearEvents(page);
}

/** The attendant sees the player out, and the game is done with. */
async function shownOut(page) {
  await expect.poll(() => mapKey(page), { timeout: 20_000 }).toBe(ENTRANCE); // a script holds input there
  await read(page, 'Did you catch your fair share?');
  await expect.poll(() => at(page)).toEqual([4, 4]);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect((await game(page)).safari).toBeNull();
}

/** Start a wild battle where the player stands. */
const encounter = page => page.evaluate(() => {
  const g = window.__sw.game;
  g.config.debug.noEncounters = false;
  const { encounter: e } = g.scene.getScene(g.registry.get('map')).mapPlugins;
  e._rateState.step = () => true;
});

test('the counter: no, too poor, then in; back early or not', async ({ page, errors }) => {
  test.setTimeout(180_000);
  await launch(page, `scene:${ENTRANCE}`, { money: 700, party: [{ species: 1, level: 5 }] });
  await teleport(page, 3, 4);
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await read(page, 'Welcome to the SAFARI ZONE!');
  await choose(page, 'For just ¥500', 1);
  await read(page, 'Please come again!');
  await expect.poll(() => at(page)).toEqual([3, 4]);
  await expect.poll(() => inputOn(page)).toBe(true);

  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await read(page, 'Welcome to the SAFARI ZONE!');
  await choose(page, 'For just ¥500');
  await read(page, "That'll be ¥500");
  await read(page, 'received 30 SAFARI BALLS');
  await read(page, "We'll call you on the PA");
  await waitForMap(page, CENTER);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(await game(page)).toEqual({ money: 200, safari: { balls: 30, steps: 600, over: false, exit: { map: ENTRANCE, x: 4, y: 2, charLayer: 'ground' } } });

  // Back through the gate: not leaving yet, then leaving.
  await quiet(page);
  for (const down of [1, 0]) {
    await clearEvents(page);
    const { x, y } = await player(page);
    await teleport(page, x, y);
    await face(page, 'down');
    await step(page, 'down'); // onto the mat, and off it
    await step(page, 'down').catch(() => {});
    await expect.poll(() => mapKey(page), { timeout: 20_000 }).toBe(ENTRANCE);
    await choose(page, 'Are you going to leave', down);
    if (down) {
      await read(page, 'Good luck!');
      await waitForMap(page, CENTER);
      await expect.poll(() => inputOn(page)).toBe(true);
      expect((await game(page)).safari.balls).toBe(30);
    }
  }
  await read(page, 'Please return any SAFARI BALLS');
  await expect.poll(() => at(page)).toEqual([4, 4]);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(await game(page)).toEqual({ money: 200, safari: null });

  // ¥200 isn't enough for another.
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await read(page, 'Welcome to the SAFARI ZONE!');
  await choose(page, 'For just ¥500');
  await read(page, 'Not enough money!');
  await expect.poll(() => at(page)).toEqual([4, 4]);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(errors).toEqual([]);
});

test("the last step: the PA calls, and the attendant shows the player out", async ({ page, errors }) => {
  await inTheZone(page, { steps: 2 });
  await step(page, 'up');
  await step(page, 'up').catch(() => {});
  await read(page, "Time's up!");
  await shownOut(page);
  expect(errors).toEqual([]);
});

test('the pause menu: RETIRE and what is left, no SAVE; retiring', async ({ page, errors }) => {
  await inTheZone(page, { balls: 12, steps: 345 });
  await waitIdle(page);
  await press(page, 'Enter');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/safari-menu.png' });
  const keys = await page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').pauseMenu._activeItems().map(i => i.key ?? i));
  expect(keys[0]).toBe('retire');
  expect(keys).not.toContain('save');
  await press(page, 'z');
  await choose(page, 'Would you like to exit the SAFARI');
  await shownOut(page);
  expect(errors).toEqual([]);
});

const throwBall = s => (s.screen === 'safari' ? ['ArrowUp', 'ArrowLeft', 'z'] : ['z']);

/** Walk into the grass for a Safari battle, with every throw of the ball going as `catches` says. */
async function battle(page, catches) {
  await teleport(page, 47, 23);
  await encounter(page);
  await face(page, 'right');
  await step(page, 'right').catch(() => {});
  const start = await waitForEvent(page, 'battle-start', { timeout: 20_000 });
  expect(start.battle.safari).toMatchObject({ balls: 1, noRoom: false });
  await expect.poll(async () => (await battleStatus(page))?.screen, { timeout: 45_000 }).toBe('safari');
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'test-results/safari-battle.png' });
  await page.evaluate((v) => {
    window.__sw.game.scene.getScene('BattleScene').driver.rng.force('catch', v, v, v, v);
  }, catches ? 0 : 65535);
  return playBattle(page, { choose: throwBall });
}

test('the last ball misses: straight back to the entrance', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await inTheZone(page, { balls: 1 });
  const end = await battle(page, false);
  expect(end.result).toMatchObject({ outcome: 'noSafariBalls', safariBalls: 0 });
  await shownOut(page);
  expect(errors).toEqual([]);
});

test('the last ball catches: then the PA calls', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await inTheZone(page, { balls: 1 });
  const end = await battle(page, true);
  expect(end.result.outcome).toBe('caught');
  await read(page, 'You are out of SAFARI BALLS!');
  await shownOut(page);
  expect(await page.evaluate(() => window.__sw.store.state.party.list.length)).toBe(2);
  expect(await mapKey(page)).toBe(ENTRANCE);
  expect(errors).toEqual([]);
});
