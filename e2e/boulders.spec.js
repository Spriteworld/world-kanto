import {
  BADGES, test, expect, launch, press, texts, closeText, waitForMap, waitForEvent, inputOn, player, teleport, face, setFlags, enterAs,
} from '@e2e/fixtures.js';

// STRENGTH boulders, floor switches, rock barriers, holes and water currents (interactables/strengthboulder.js and
// watercurrent.js) in Victory Road and Seafoam Islands. The maps' own objects; a boulder is moved near its goal first.

const PARTY = [{ species: 131, level: 40 }];
const flag = (page, name) => page.evaluate(n => window.__sw.store.state.game.gameFlags[n], name);

/** No wild Pokémon, on the step or wandering: one would stop a walk or a ride at random. */
const noEncounters = page => page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });

/** Every boulder on the map, as "x,y". */
const boulders = page => page.evaluate(() => {
  const game = window.__sw.game;
  const s = game.scene.getScene(game.registry.get('map'));
  return [...s.characters.values()].filter(c => c.config.type === 'strength-boulder')
    .map(c => { const p = s.gridEngine.getPosition(c.config.id); return `${p.x},${p.y}`; }).sort();
});
/** Move the boulder at `from` to `to`. */
const placeBoulder = (page, from, to) => page.evaluate(({ from, to }) => {
  const game = window.__sw.game;
  const s = game.scene.getScene(game.registry.get('map'));
  const c = [...s.characters.values()].find(b => {
    const p = b.config.type === 'strength-boulder' && s.gridEngine.getPosition(b.config.id);
    return p && p.x === from[0] && p.y === from[1];
  });
  s.gridEngine.setPosition(c.config.id, { x: to[0], y: to[1] }, s.gridEngine.getCharLayer(c.config.id));
}, { from, to });
const blocked = (page, x, y) => page.evaluate(({ x, y }) => {
  const game = window.__sw.game;
  const s = game.scene.getScene(game.registry.get('map'));
  return s.gridEngine.isBlocked({ x, y }, 'ground');
}, { x, y });
/** Put the player on the water at (x, y), surfing. */
const surfAt = (page, x, y) => page.evaluate(({ x, y }) => {
  const { game, store } = window.__sw;
  const s = game.scene.getScene(game.registry.get('map'));
  store.commit('game/SET_ON_SURF', true);
  s.gridEngine.setPosition('player', { x, y }, 'ground');
  const p = s.characters.get('player');
  p.stateMachine.setState(p.stateDef.SURF);
}, { x, y });

test('Victory Road 1F: a pushed boulder presses the switch and opens the barrier, until you go outside', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoVictoryRoadF1', { flags: { has_strength: false }, party: PARTY });
  await noEncounters(page);
  expect(await boulders(page)).toEqual(['24,24', '27,30', '36,15']);
  expect([await blocked(page, 32, 26), await blocked(page, 32, 27)]).toEqual([true, true]);
  await placeBoulder(page, [27, 30], [39, 28]);
  await teleport(page, 38, 28);
  await face(page, 'right');

  await page.screenshot({ path: 'test-results/barrier-switch.png' });

  // Without STRENGTH it doesn't budge.
  await press(page, 'ArrowRight', 300);
  await page.waitForTimeout(500);
  expect(await boulders(page)).toContain('39,28');

  await setFlags(page, { ...BADGES, has_strength: true });
  await press(page, 'ArrowRight', 150);
  await expect.poll(() => boulders(page)).toContain('40,28');
  await expect.poll(() => flag(page, 'victory_road_1f_switch')).toBe(true);
  expect([await blocked(page, 32, 26), await blocked(page, 32, 27)]).toEqual([false, false]);
  expect(await player(page)).toMatchObject({ x: 38, y: 28 }); // one bump, one tile, and the player stays put

  await page.evaluate(() => {
    const { game } = window.__sw;
    game.scene.getScene(game.registry.get('map')).scene.start('KantoWorld', {});
  });
  await waitForMap(page, 'KantoWorld');
  expect(await flag(page, 'victory_road_1f_switch')).toBe(false);
});

test('Seafoam 1F: a boulder down the hole is on the next floor, and so is a player who follows it', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoSeafoamIslandsF1', { flags: { ...BADGES, has_strength: true }, party: PARTY });
  await noEncounters(page);
  await placeBoulder(page, [42, 24], [42, 20]);
  await teleport(page, 43, 20);
  await face(page, 'left');
  await press(page, 'ArrowLeft', 150);
  await expect.poll(() => flag(page, 'seafoam_1f_boulder_1_fell')).toBe(true);
  await expect.poll(() => boulders(page)).toEqual(['52,21']); // the other one

  await teleport(page, 42, 20);
  await press(page, 'ArrowLeft', 200);
  await waitForMap(page, 'KantoSeafoamIslandsBF1');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(await player(page)).toMatchObject({ x: 41, y: 20 }); // landed, and not warped back up
  expect(await boulders(page)).toEqual(['42,20']);
});

test('Seafoam B3F: the current carries a surfer down to B4F; two boulders stop it', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoSeafoamIslandsBF3', { flags: { ...BADGES, has_surf: true }, party: PARTY });
  await noEncounters(page);

  // Its fast water can't be surfed onto.
  await teleport(page, 40, 22);
  await face(page, 'down');
  await press(page, 'z');
  await waitForEvent(page, 'textbox-changedata');
  expect((await texts(page)).join(' ')).toContain('The current is much too fast!');
  expect((await player(page)).state).not.toBe('surf');
  await closeText(page);
  await expect.poll(() => inputOn(page)).toBe(true);

  await setFlags(page, { seafoam_b2f_boulder_1_fell: true, seafoam_b2f_boulder_2_fell: true });
  await surfAt(page, 43, 21);
  await page.waitForTimeout(1000);
  expect(await player(page)).toMatchObject({ x: 43, y: 21, state: 'surf' }); // calm

  await setFlags(page, { seafoam_b2f_boulder_2_fell: false });
  await waitForMap(page, 'KantoSeafoamIslandsBF4');
  await expect.poll(async () => (await player(page)).state).toBe('surf');
  // B4F's edge has its own current, which runs north onto the bank or calm water.
  await expect.poll(async () => (await player(page)).y, { timeout: 15_000 }).toBeLessThan(33);
});

test('Seafoam B3F: with both boulders down, the dry channel below the water goes nowhere', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSeafoamIslandsBF4', { flags: { ...BADGES, has_surf: true }, party: PARTY });
  await noEncounters(page);
  await setFlags(page, { seafoam_b2f_boulder_1_fell: true, seafoam_b2f_boulder_2_fell: true });
  await enterAs(page, 'KantoSeafoamIslandsBF3', undefined, 41, 19); // the map loads with its water stopped
  await surfAt(page, 45, 25);
  // Down off the water and as far along the channel as the ground goes.
  const steps = [];
  for (let i = 0; i < 8; i++) {
    await press(page, 'ArrowDown', 250);
    await page.waitForTimeout(400);
    const { x, y, state } = await player(page);
    steps.push(`${x},${y} ${state}`);
  }
  expect(await page.evaluate(() => window.__sw.game.registry.get('map')), steps.join(' | ')).toBe('KantoSeafoamIslandsBF3');
  expect(steps.at(-1), steps.join(' | ')).toBe('45,29 idle');
});

for (const [map, from, by, calm, dry, edge] of [
  ['KantoSeafoamIslandsBF3', 'KantoSeafoamIslandsBF4', 'seafoam_b2f_boulder', [42, 24], [45, 30], [41, 19]],
  ['KantoSeafoamIslandsBF4', 'KantoSeafoamIslandsBF3', 'seafoam_b3f_boulder', [26, 22], null, [30, 28]],
]) {
  test(`${map}: the water looks calm once the boulders are in it`, async ({ page, errors }) => {
    /** What is drawn at a tile, on the layers that change: the pictures its water goes through. */
    const drawn = ([x, y]) => page.evaluate(async ({ x, y }) => {
      const { game } = window.__sw;
      const { tilemap } = game.scene.getScene(game.registry.get('map')).config;
      const water = new Set();
      for (let i = 0; i < 12; i++) {
        water.add(tilemap.getTileAt(x, y, true, 'water').index);
        await new Promise(resolve => { setTimeout(resolve, 100); });
      }
      return { water: [...water], extra: tilemap.layers.filter(l => l.name.startsWith('stopped_')).length };
    }, { x, y });

    await launch(page, `scene:${from}`, { party: PARTY, flags: BADGES });
    await noEncounters(page);
    await enterAs(page, map, undefined, ...edge);
    const fast = await drawn(calm);
    expect(fast.water.length).toBeGreaterThan(1);
    if (dry) expect((await drawn(dry)).water).not.toContain(-1);
    expect(await page.evaluate(() => {
      const { game } = window.__sw;
      const { overworld_encounter: wild, watercurrent } = game.scene.getScene(game.registry.get('map')).mapPlugins;
      const surf = wild._tiles.filter(t => t.section === 'surf');
      return { surf: surf.length > 0, inCurrent: surf.filter(t => watercurrent.flowAt(t.x, t.y) || watercurrent.tooFastAt(t.x, t.y)).length };
    })).toEqual({ surf: true, inCurrent: 0 });

    await enterAs(page, from, undefined, 35, 21);
    await setFlags(page, { [`${by}_1_fell`]: true, [`${by}_2_fell`]: true });
    await enterAs(page, map, undefined, ...edge);
    const after = await drawn(calm);
    expect(after.extra).toBe(0);
    expect(after.water).not.toContain(-1);
    expect(after.water.length).toBeGreaterThan(1); // calm water moves too
    expect(after.water.filter(index => fast.water.includes(index))).toEqual([]);
    if (dry) expect((await drawn(dry)).water).toEqual([-1]);
    await page.screenshot({ path: `test-results/calm-${map}.png` });
  });
}
