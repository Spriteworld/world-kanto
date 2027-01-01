import {
  test, expect, launch, teleport, face, step, player, playBattle, inputOn, press, textboxOpen, battleStatus,
  readAll, clearEvents, storeState, setFlags, findObjects, waitForMap, STRONG,
} from '@e2e/fixtures.js';

// The ways around Saffron the story shuts (worlds/kanto/master/maps/frlg_saffron.py): the thirsty guards, GIOVANNI in
// SILPH CO. and the ROCKET at its door, and the S.S. ANNE's sailor.

const LEAD = { species: 25, level: 30 };
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const flag = async (page, key) => (await page.evaluate(k => window.__sw.store.state.game.gameFlags[k], key));
const here = page => page.evaluate(() => [...window.__sw.game.scene.getScene(window.__sw.game.registry.get('map')).characters.values()]
  .map(c => c.config?.name ?? c.config?.id));
const hasTea = async page => Object.values((await storeState(page)).bag).flat().some(i => i?.id === 'tea');
/** Walk onto a tile from the side, `dir` being the way walked, and return what is said. */
const walkOnto = async (page, { x, y }, dir) => {
  await teleport(page, x - DIR[dir][0], y - DIR[dir][1]);
  await face(page, dir);
  await clearEvents(page);
  await step(page, dir).catch(() => {}); // a script takes the input away
};
const at = async (page) => { const { x, y } = await player(page); return { x, y }; };

for (const [gate, back, into] of [
  ['Route5SouthEntrance', 'up', 'down'], ['Route6NorthEntrance', 'down', 'up'],
  ['Route7EastEntrance', 'left', 'right'], ['Route8WestEntrance', 'right', 'left'],
]) {
  test(`${gate}'s guard turns the player back until given the TEA`, async ({ page, errors }) => {
    await launch(page, `scene:Kanto${gate}`, { party: [LEAD] });
    const tiles = (await findObjects(page, 'trigger')).filter(o => o.name.startsWith(`${gate}Guard`));
    expect(tiles).toHaveLength(3);
    for (const tile of tiles) {
      await walkOnto(page, tile, into);
      expect(await readAll(page)).toMatch(/thirsty/i);
      expect(await at(page)).toEqual({ x: tile.x + DIR[back][0], y: tile.y + DIR[back][1] });
    }

    // From the far tile, the player walks over to hand it to them.
    await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'tea', qty: 1 }));
    await walkOnto(page, tiles[1], into);
    expect(await readAll(page)).toMatch(/tea/i);
    expect([await hasTea(page), await flag(page, 'guards_got_tea')]).toEqual([false, true]);

    await walkOnto(page, tiles[2], into);
    expect(await inputOn(page)).toBe(true);
    expect(await at(page)).toEqual({ x: tiles[2].x, y: tiles[2].y });
    await step(page, into);
    expect(errors).toEqual([]);
  });
}

test('with the doors shuffled the guards let anyone by', async ({ page, errors }) => {
  await launch(page, 'scene:KantoRoute5SouthEntrance', { party: [LEAD], gameDef: { entranceRandomizer: 'random' } });
  const [tile] = (await findObjects(page, 'trigger')).filter(o => o.name.startsWith('Route5SouthEntranceGuard'));
  await walkOnto(page, tile, 'down');
  await step(page, 'down');
  expect(await at(page)).toEqual({ x: tile.x, y: tile.y + 1 });
  expect(await textboxOpen(page)).toBe(false);
  expect(errors).toEqual([]);
});

test("Cinnabar Gym's door is locked until the player has the SECRET KEY", async ({ page, errors }) => {
  await launch(page, 'scene:KantoCinnabarIsland', { party: [LEAD], flags: { has_volcanobadge: false } });
  const tile = (await findObjects(page, 'trigger')).find(o => o.name === 'CinnabarGymDoorLocked');
  await walkOnto(page, tile, 'up');
  expect(await readAll(page)).toMatch(/door is locked/);
  await expect.poll(() => at(page)).toEqual({ x: tile.x, y: tile.y + 1 });

  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'secret_key', qty: 1 }));
  await walkOnto(page, tile, 'up');
  expect(await textboxOpen(page)).toBe(false);
  await step(page, 'up').catch(() => {}); // the door takes the input away
  await waitForMap(page, 'KantoCinnabarGym');
  expect(errors).toEqual([]);
});

test("with the doors shuffled Cinnabar Gym's door isn't locked", async ({ page, errors }) => {
  await launch(page, 'scene:KantoCinnabarIsland', { party: [LEAD], flags: { has_volcanobadge: false }, gameDef: { entranceRandomizer: 'random' } });
  const tile = (await findObjects(page, 'trigger')).find(o => o.name === 'CinnabarGymDoorLocked');
  await walkOnto(page, tile, 'up');
  expect(await textboxOpen(page)).toBe(false);
  expect(await at(page)).toEqual({ x: tile.x, y: tile.y });
  expect(errors).toEqual([]);
});

test('GIOVANNI stops the player in the boardroom, and beaten, TEAM ROCKET leaves', async ({ page, errors }) => {
  test.setTimeout(200_000);
  await launch(page, 'scene:KantoSilphCoF11', { party: [STRONG] });
  const rockets = async () => (await here(page)).filter(n => /Giovanni|F11Grunt/.test(n)).length;
  expect(await rockets()).toBe(3);
  const tile = (await findObjects(page, 'trigger')).find(o => o.name === 'SilphCoF11GiovanniTrigger2');
  await walkOnto(page, tile, 'up');
  await expect.poll(async () => {
    if (await battleStatus(page)) return true;
    if (await textboxOpen(page)) await press(page, 'z');
    return false;
  }, { timeout: 60_000, intervals: [150] }).toBe(true);
  expect((await playBattle(page)).result.outcome).toBe('win');
  await expect.poll(async () => {
    if (await textboxOpen(page)) await press(page, 'z');
    return await battleStatus(page) === null && inputOn(page);
  }, { timeout: 40_000, intervals: [250] }).toBe(true);
  expect(await flag(page, 'hide_saffron_rockets')).toBe(true);
  expect(await rockets()).toBe(0);
  await walkOnto(page, tile, 'up');
  await step(page, 'up');
  expect(await battleStatus(page)).toBeNull();
  expect(errors).toEqual([]);
});

for (const freed of [false, true]) {
  test(`SILPH CO. and Saffron ${freed ? 'have their own people back' : 'are full of ROCKETS'}`, async ({ page, errors }) => {
    // The people of a map are placed as it is entered: set the flag, then enter it again.
    const enter = async (key) => {
      await launch(page, `scene:${key}`, { party: [LEAD], flags: { hide_saffron_rockets: freed } });
      await page.evaluate((k) => { window.__sw.game.scene.getScene(k).scene.restart(); }, key);
      await page.waitForTimeout(500);
      await waitForMap(page, key);
      return here(page);
    };
    expect((await enter('KantoSilphCoF2')).filter(n => /F2(Grunt|Jerry|Connor)/.test(n))).toHaveLength(freed ? 0 : 4);
    expect((await enter('KantoSilphCoF1')).some(n => /CivilianWorkerF/.test(n))).toBe(freed);
    expect(errors).toEqual([]);
  });
}

// Blocking the door is tried on the whole of Kanto, where a script that runs as the map loads runs for every town. The
// rest use Saffron alone, which draws about three times as fast.
for (const [when, map, flags, gameDef, blocked] of [
  ['blocks the door until Mr. Fuji is rescued', 'KantoWorld', {}, {}, true],
  ['is asleep beside the door once Mr. Fuji is rescued', 'KantoSaffronCity', { rescued_mr_fuji: true }, {}, false],
  ['stays beside the door with the doors shuffled', 'KantoSaffronCity', {}, { entranceRandomizer: 'random' }, false],
  ['is gone with TEAM ROCKET', 'KantoSaffronCity', { hide_saffron_rockets: true }, {}, false],
]) {
  test(`the ROCKET at SILPH CO. ${when}`, async ({ page, errors }) => {
    await launch(page, `scene:${map}`, { party: [LEAD], flags, gameDef });
    const front = (await findObjects(page, 'warpLocation')).find(o => o.name === 'SilphCoF1W0Out');
    const guard = () => page.evaluate((map) => {
      const ge = window.__sw.game.scene.getScene(map).gridEngine;
      return ge.hasCharacter('SaffronCityRocketM6') ? ge.getPosition('SaffronCityRocketM6') : null;
    }, map);
    const enter = async (tile) => {
      await page.evaluate(({ map, x, y }) => { // no return value: it would be the whole scene
        window.__sw.game.scene.getScene(map).scene.restart({ playerLocation: { map, x, y, charLayer: 'ground' } });
      }, { map, ...tile });
      await page.waitForTimeout(500);
      await waitForMap(page, map);
      await expect.poll(() => inputOn(page)).toBe(true);
    };
    await enter({ x: front.x, y: front.y + 1 });
    const beside = { x: front.x + 1, y: front.y };
    if (flags.hide_saffron_rockets) expect(await guard()).toBeNull();
    else await expect.poll(guard).toEqual(blocked ? { x: front.x, y: front.y } : beside);

    if (blocked || flags.rescued_mr_fuji) {
      if (!blocked) await teleport(page, beside.x, beside.y + 1);
      await face(page, 'up');
      await clearEvents(page);
      await press(page, 'z');
      expect(await readAll(page)).toMatch(blocked ? /security guard/ : /snooze/);
    }
    if (blocked) {
      await page.keyboard.press('ArrowUp', { delay: 400 });
      expect(await at(page)).toEqual({ x: front.x, y: front.y + 1 });
      // Someone coming out of the building (an older save) isn't landed on.
      await enter(front);
      expect(await guard()).toEqual(beside);
      await step(page, 'down');
    } else {
      await teleport(page, front.x, front.y + 1);
      await step(page, 'up');
      expect(await at(page)).toEqual({ x: front.x, y: front.y });
    }
    expect(errors).toEqual([]);
  });
}

test('the sailor lets only those with a ticket onto the S.S. ANNE', async ({ page, errors }) => {
  await launch(page, 'scene:KantoVermilionCity', { party: [LEAD] });
  const tiles = (await findObjects(page, 'trigger')).filter(o => o.name.startsWith('VermilionCityFerrySailorTicket'));
  expect(tiles).toHaveLength(2);
  for (const tile of tiles) {
    await walkOnto(page, tile, 'down');
    expect(await readAll(page)).toMatch(/ticket/i);
    expect(await at(page)).toEqual({ x: tile.x, y: tile.y - 1 });
  }
  await setFlags(page, { got_ss_ticket: true });
  await walkOnto(page, tiles[1], 'down');
  expect(await readAll(page)).toMatch(/flashed/i);
  expect(await at(page)).toEqual({ x: tiles[1].x, y: tiles[1].y });
  // Back off the ship, nobody asks.
  await step(page, 'up');
  await clearEvents(page);
  expect(await textboxOpen(page)).toBe(false);
  expect(errors).toEqual([]);
});
