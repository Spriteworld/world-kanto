import { BADGES, test, expect, launch, press, tap, teleport, player, waitForMap } from '@e2e/fixtures.js';

// Fly on the Sevii Islands: between the islands of a group, as in the games, and everywhere under Fly Anywhere
// (src/utilities/flyAnywhere.js).

const FLYER = [{ species: 16, level: 30, moves: [{ id: 19, pp: 10, ppUps: 0 }] }];
const VISITED = Object.fromEntries(['one', 'two', 'three', 'four', 'five', 'six', 'seven'].map(n => [`visited_${n}_island`, true]));
const flags = page => page.evaluate(() => ({ ...window.__sw.store.state.game.gameFlags }));
const mapState = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene('TownMap');
  return s?.sys.isActive() && s._cursorBox
    ? { name: s._nameText?.text ?? null, places: s._fly.map(d => d.label), tab: s._pages[s._page].label, tabs: s._pages.map(p => p.label) } : null;
});
async function openFly(page) {
  await page.evaluate(() => window.__sw.game.events.emit('use-key-item', 'hm02_fly'));
  await expect.poll(async () => (await mapState(page))?.name ?? null).toBeTruthy();
  await page.waitForTimeout(300);
  return mapState(page);
}
async function landsAt(page, x, y) {
  await expect.poll(async () => { const p = await player(page).catch(() => null); return p && { x: p.x, y: p.y }; }, { timeout: 60_000 })
    .toEqual({ x, y });
  await waitForMap(page, 'KantoWorld');
}
test('from One Island: the visited islands of its group, and only those; Fly lands by the Pokémon Center', async ({ page, errors }) => {
  test.setTimeout(180_000);
  await launch(page, 'scene:KantoWorld', { flags: { ...BADGES, has_fly: true, visited_pallet: true, visited_three_island: true, visited_four_island: true }, party: FLYER });
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  await teleport(page, 494, 138);
  await press(page, 'ArrowDown', 300);
  await expect.poll(async () => (await flags(page)).visited_one_island).toBe(true); // going there is the visit

  expect(await openFly(page)).toEqual({ name: 'One Island', places: ['One Island', 'Three Island'], tab: 'ISLANDS', tabs: ['ISLANDS'] });
  await tap(page, 'ArrowRight');
  await expect.poll(async () => (await mapState(page)).name).toBe('Three Island');
  await page.screenshot({ path: 'test-results/flyislands-group.png' });
  await tap(page, 'z');
  await landsAt(page, 690, 244);
  expect(errors).toEqual([]);
});

test('Fly Anywhere: a tab for each map, from Kanto to an island and back', async ({ page, errors }) => {
  test.setTimeout(240_000);
  await launch(page, 'scene:KantoWorld', { flags: { ...BADGES, ...VISITED, has_fly: true, visited_pallet: true, sevii_detour_finished: true }, party: FLYER });
  await teleport(page, 86, 274);
  expect((await openFly(page)).tabs).toEqual(['KANTO']);
  await press(page, 'x');
  await expect.poll(() => mapState(page)).toBe(null);

  await page.evaluate(() => window.__sw.setGameDef({ flyAnywhere: true }));
  expect(await openFly(page)).toMatchObject({ tab: 'KANTO', tabs: ['KANTO', 'ISLANDS'] });
  await page.screenshot({ path: 'test-results/flyislands-kanto.png' });
  // Right past the last place is the next tab; left past the first is back.
  for (let i = 0; i < 12 && (await mapState(page))?.tab !== 'ISLANDS'; i++) { await tap(page, 'ArrowRight'); await page.waitForTimeout(400); }
  expect((await mapState(page)).places).toHaveLength(7);
  await page.screenshot({ path: 'test-results/flyislands-islands.png' });
  const picked = (await mapState(page)).name;
  const to = await page.evaluate(l => window.__sw.game.scene.getScene('TownMap')._fly.find(d => d.label === l).landing, picked);
  await tap(page, 'z');
  await landsAt(page, to.x, to.y);

  expect(await openFly(page)).toMatchObject({ tab: 'ISLANDS', name: picked, tabs: ['KANTO', 'ISLANDS'] });
  for (let i = 0; i < 12 && (await mapState(page))?.tab !== 'KANTO'; i++) { await tap(page, 'ArrowLeft'); await page.waitForTimeout(400); }
  expect(await mapState(page)).toMatchObject({ tab: 'KANTO', name: 'Pallet Town' });
  await tap(page, 'z');
  await landsAt(page, 86, 274);
  expect(errors).toEqual([]);
});

test('a bird takes the player and brings them down; a place with a storm or a strong wind can\'t be picked', async ({ page, errors }) => {
  test.setTimeout(180_000);
  await launch(page, 'scene:KantoWorld', {
    flags: { ...BADGES, has_fly: true, visited_pallet: true, visited_viridian: true }, party: FLYER, gameDef: { owEncounters: false, owWeather: 'off' },
  });
  await teleport(page, 86, 274);
  const weather = (type, places) => page.evaluate(w => window.__sw.store.commit('game/SET_WEATHER_OVERRIDE', w), type && { type, places });
  const says = () => page.evaluate(() => window.__sw.game.scene.getScene('TownMap')._poiText.text);

  for (const [type, text] of [['thunderstorm', 'Too stormy to land'], ['heavy_wind', 'Too windy to land']]) {
    await weather(type, ['ViridianCity']);
    await openFly(page);
    await tap(page, 'ArrowUp');
    await expect.poll(async () => (await mapState(page)).name).toBe('Viridian City');
    expect(await says()).toBe(text);
    await page.screenshot({ path: `test-results/fly-${type}.png` });
    await tap(page, 'z');
    await page.waitForTimeout(500);
    expect((await mapState(page)).name).toBe('Viridian City');
    // A click on it does no more.
    await page.evaluate(() => {
      const s = window.__sw.game.scene.getScene('TownMap');
      const { x, y } = s._cursor;
      s._squareUnder = () => ({ x, y });
      s._onPointerDown({});
      delete s._squareUnder;
    });
    expect(await page.evaluate(() => window.__sw.game.scene.getScene('TownMap')._closing)).toBe(false);
    await press(page, 'x');
    await expect.poll(() => mapState(page)).toBe(null);
  }

  await weather(null);
  await openFly(page);
  await tap(page, 'ArrowUp');
  await tap(page, 'z');
  const bird = () => page.evaluate(() => {
    const s = window.__sw.game.scene.getScene('KantoWorld');
    const box = s.children?.list.find(o => o.type === 'Container' && o.list.some(c => c.texture?.key === 'fly_bird'));
    return box?.visible ? { frame: box.list[0].frame.name, player: s.mapPlugins.player.player.visible } : null;
  });
  let seen = 0;
  const rides = new Set();
  for (let i = 0; i < 80 && (seen < 1 || rides.size < 2 || await bird()); i++) {
    const b = await bird();
    if (b) await page.screenshot({ path: `test-results/fly-bird-${String(seen++).padStart(2, '0')}.png` });
    if (b?.frame) { rides.add(b.frame); expect(b.player).toBe(false); }
    await page.waitForTimeout(60);
  }
  expect(seen).toBeGreaterThan(3);
  await landsAt(page, 94, 213);
  await expect.poll(() => page.evaluate(() => window.__sw.game.registry.get('player_input')), { timeout: 20_000 }).toBe(true);
  expect(await bird()).toBe(null);
  expect(await page.evaluate(() => window.__sw.game.scene.getScene('KantoWorld').mapPlugins.player.player.visible)).toBe(true);
  await press(page, 'ArrowDown', 300);
  await expect.poll(async () => (await player(page)).y).toBeGreaterThan(213);
  expect(errors).toEqual([]);
});
