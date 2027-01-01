import { test, expect, tap, press, waitForMap, player } from '@e2e/fixtures.js';

// The Fly debug save (debugSaves/fly.js) on the real boot: index.html, not test mode.

/** The music's volume and click to move, now. */
const settings = page => page.evaluate(() => ({
  bgm: document.querySelector('#app').__vue_app__.config.globalProperties.$store.state.game.bgmVolume,
  clickToMove: window.__sw.game.config.debug.clickToMove,
}));
const storage = page => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
const ui = (page, fn, arg) => page.evaluate(([src, a]) => (0, eval)(`(${src})`)(window.__sw.game.scene.getScene('OverworldUI'), a), [fn.toString(), arg]);
const flyNames = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene('TownMap');
  return s?.sys.isActive() ? s._nameText?.text ?? null : null;
});

test('?debugSave=fly: flies to visited places only, and saves nothing to the browser', async ({ page }) => {
  test.setTimeout(180_000);
  await page.addInitScript(() => {
    window.__sw = {}; // PhaserGame.vue puts the game here
    localStorage.setItem('sw_active_slot', '2');
    localStorage.setItem('sw_game_slot2', JSON.stringify({ saveFormat: 2, seed: 1, playerName: 'REAL', currentMap: 'KantoPalletTown', gameFlags: {}, mapVars: {} }));
  });
  await page.goto('/?debugSave=fly');
  await waitForMap(page, 'KantoWorld', { timeout: 90_000 });
  expect(await player(page)).toMatchObject({ x: 299, y: 213 });
  const before = await storage(page);

  // Pause menu: DEBUG is listed; SAVE writes nothing.
  await ui(page, s => s.pauseMenu.open());
  expect(await ui(page, s => s.pauseMenu._activeItems().map(i => i.key))).toEqual(expect.arrayContaining(['save', 'debug']));
  await ui(page, (s) => { const { confirm } = s.pauseMenu; s.pauseMenu.confirm = () => 'save'; s._handleMenuConfirm(); s.pauseMenu.confirm = confirm; });
  await expect.poll(() => ui(page, s => !!s._activeChoicePrompt?._menu?.active)).toBe(true);
  await tap(page, 'z');
  await expect.poll(() => ui(page, s => s.textbox._fullText)).toBe('Debug save: nothing was saved.');
  await expect.poll(() => ui(page, s => s.registry.get('player_input'))).toBe(true);
  expect(await storage(page)).toBe(before);

  // The party's first Pokémon: FLY, from Vermilion City up to Cerulean City by way of Routes 6 and 5, over Saffron (not visited).
  await ui(page, s => s._openPauseMenuAt('team'));
  await page.waitForTimeout(500);
  await tap(page, 'z');
  const labels = () => ui(page, s => s.pauseMenu.teamScreen.screen.menu.items.map(i => i.label));
  await expect.poll(labels).toContain('FLY');
  expect((await labels()).slice(0, 2)).toEqual(['FLY', 'SWITCH']);
  await page.screenshot({ path: 'test-results/party-menu.png' });
  for (let i = (await labels()).indexOf('FLY'); i > 0; i--) await tap(page, 'ArrowDown');
  await tap(page, 'z');
  await expect.poll(() => flyNames(page)).toBe('Vermilion City');
  await page.screenshot({ path: 'test-results/debugsave-flymap.png' });
  for (const name of ['Route 6', 'Route 5', 'Cerulean City']) {
    await tap(page, 'ArrowUp');
    await expect.poll(() => flyNames(page)).toBe(name);
  }
  await tap(page, 'z');
  await expect.poll(async () => { const p = await player(page).catch(() => null); return p && { x: p.x, y: p.y }; }, { timeout: 60_000 }).toEqual({ x: 306, y: 66 });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: 'test-results/debugsave-landed.png' });
  expect(await storage(page)).toBe(before);
});

test('DEBUG turns a visited place off during play, and the title screen ends the debug save', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    window.__sw = {};
    localStorage.setItem('sw_options', JSON.stringify({ bgmVolume: 7 }));
  });
  await page.goto('/?debugSave=fly');
  await waitForMap(page, 'KantoWorld', { timeout: 90_000 });
  const before = await storage(page);
  expect(await settings(page)).toEqual({ bgm: 0, clickToMove: true });
  const flag = () => page.evaluate(() => document.querySelector('#app').__vue_app__.config.globalProperties.$store.state.game.gameFlags.visited_cerulean);
  expect(await flag()).toBe(true);

  await ui(page, s => s._openPauseMenuAt('debug'));
  await page.waitForTimeout(500);
  await tap(page, 'ArrowRight'); // WARP → DEBUG → FLAGS
  await tap(page, 'ArrowRight');
  const steps = await ui(page, s => s.pauseMenu.debugScreen._flagItems().findIndex(i => i.key === 'visited_cerulean'));
  for (let i = 0; i <= steps; i++) await ui(page, s => s.pauseMenu.debugScreen.nav(1)); // the tab strip comes first
  await page.screenshot({ path: 'test-results/debugsave-flags.png' });
  await tap(page, 'z');
  await expect.poll(flag).toBe(false);
  await press(page, 'x');
  await page.waitForTimeout(1000);
  await waitForMap(page, 'KantoWorld');
  expect(await flag()).toBe(false);
  expect(await storage(page)).toBe(before);

  await page.keyboard.press('F1');
  await expect.poll(() => page.evaluate(() => window.__sw.game.scene.isActive('TitleScreen')), { timeout: 20_000 }).toBe(true);
  expect(await settings(page)).toEqual({ bgm: 7, clickToMove: false });
  expect(await storage(page)).toBe(before);
});

test('CONTINUE → DEBUG SAVE starts it, and the real slot stays as it was', async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    window.__sw = {};
    // No sw_active_slot, and the only save in slot 2: boot loads no world, so the title screen has to.
    localStorage.setItem('sw_game_slot2', JSON.stringify({ saveFormat: 2, seed: 1, playerName: 'REAL', currentMap: 'KantoPalletTown', gameFlags: {}, mapVars: {} }));
  });
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => !!window.__sw.game?.scene.isActive('TitleScreen')), { timeout: 60_000 }).toBe(true);
  const before = await storage(page);
  const title = () => page.evaluate(() => { const t = window.__sw.game.scene.getScene('TitleScreen'); return { state: t._state, row: t._rows[t._cursorIdx]?.label }; });
  if ((await title()).state === 'idle') await tap(page, 'z');
  await expect.poll(title).toEqual({ state: 'mainMenu', row: 'CONTINUE' });
  await tap(page, 'z');
  await expect.poll(async () => (await title()).state).toBe('continuePicker');
  for (let i = 0; i < 4 && (await title()).row !== 'DEBUG SAVE'; i++) await tap(page, 'ArrowDown');
  await page.screenshot({ path: 'test-results/debugsave-title.png' });
  await tap(page, 'z');
  await waitForMap(page, 'KantoWorld', { timeout: 60_000 });
  expect(await player(page)).toMatchObject({ x: 299, y: 213 });
  expect(await settings(page)).toEqual({ bgm: 0, clickToMove: true });
  const state = await page.evaluate(() => {
    const { $store } = document.querySelector('#app').__vue_app__.config.globalProperties;
    $store.dispatch('saveGame');
    return { party: $store.state.party.list.length, key: $store.state.bag.keyItems.map(e => e.id), hms: $store.state.bag.tms.map(e => e.id) };
  });
  expect(state.party).toBe(3);
  expect(state.key).toEqual(expect.arrayContaining(['bicycle', 'town_map']));
  expect(state.hms).toContain('hm02_fly');
  expect(await storage(page)).toBe(before);
});
