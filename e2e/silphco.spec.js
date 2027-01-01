import {
  test, expect, launch, press, step, texts, closeText, clearEvents, waitForEvent, teleport, face, playBattle, battleStatus,
  listen, played, player, readAll, STRONG,
} from '@e2e/fixtures.js';

/** From now on, note each tile the rival reaches, and the last one he was on when he went. */
const trackRival = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene('KantoSilphCoF7');
  window.__rival = { tiles: [], gone: null };
  s.events.on('postupdate', () => {
    const npc = s.characters.get('SilphCoRival');
    if (!npc) { window.__rival.gone ??= window.__rival.tiles.at(-1); return; }
    const { x, y } = s.gridEngine.getPosition(npc.config.id);
    const at = `${x},${y}`;
    if (window.__rival.tiles.at(-1) !== at) window.__rival.tiles.push(at);
  });
});

for (const row of [4, 5]) {
  test(`7F: beaten, the rival leaves by the warp pad (met on row ${row})`, async ({ page, errors }) => {
    test.setTimeout(150_000);
    await launch(page, 'scene:KantoSilphCoF7', { party: [STRONG], flags: { rival_has_squirtle: true } });
    await teleport(page, 3, row);
    await listen(page);
    await trackRival(page);
    await step(page, 'left');
    for (let i = 0; i < 150 && (await battleStatus(page)) === null; i++) {
      await press(page, 'z');
      await page.waitForTimeout(200);
    }
    expect((await playBattle(page)).result.outcome).toBe('win');
    await expect.poll(async () => {
      await press(page, 'z');
      return page.evaluate(() => window.__rival.gone);
    }, { timeout: 60_000 }).toBe('5,4');
    await readAll(page);
    expect(await played(page, 'sfx-warp_in')).toBe(1);
    // Only he went: the player is where they fought.
    expect(await player(page)).toMatchObject({ x: 2, y: row });
    expect(await page.evaluate(() => window.__sw.game.registry.get('map'))).toBe('KantoSilphCoF7');
    expect(errors).toEqual([]);
  });
}

test('11F: the PC in the PRESIDENT\'s room works', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSilphCoF11');
  await teleport(page, 5, 8);
  await face(page, 'up');
  await clearEvents(page);
  await press(page, 'z');
  expect(await waitForEvent(page, 'computer-open')).toEqual({ type: 'pokecenterComputer' });
  expect(errors).toEqual([]);
});

test('3F: the laptops and the plans on the desks can be read', async ({ page, errors }) => {
  await launch(page, 'scene:KantoSilphCoF3');
  for (const [x, y, dir, line] of [[4, 12, 'right', 'complicated words'], [14, 12, 'right', 'complicated words'], [8, 13, 'left', 'blueprint']]) {
    await clearEvents(page);
    await teleport(page, x, y);
    await face(page, dir);
    await press(page, 'z');
    await expect.poll(async () => (await texts(page))[0] ?? '', `${x},${y}`).toContain(line);
    await closeText(page);
  }
  expect(errors).toEqual([]);
});
