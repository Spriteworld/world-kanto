import {
  test, expect, launch, teleport, face, playBattle, waitBackOnMap, storeState, STRONG, findObjects, textboxOpen, texts,
  readAll, inputOn, throwFirstBall, battleStatus, press,
} from '@e2e/fixtures.js';

// The SNORLAX in the road (kanto.json's Route12SnorlaxFlute* and Route16SnorlaxFlute* triggers): after its battle the
// screen fades out, it is gone, and the screen fades in.

for (const [name, choose] of [['beaten', undefined], ['caught', throwFirstBall]]) {
  test(`SNORLAX, ${name}, is gone while the screen is dark`, async ({ page, errors }) => {
    test.setTimeout(120_000);
    await launch(page, 'scene:KantoRoute12', { party: [STRONG], bag: { poke_flute: 1, master_ball: 1 } });
    const [snorlax] = (await findObjects(page, 'pkmn')).filter(o => o.name === 'Route12Snorlax');
    await teleport(page, snorlax.x - 1, snorlax.y);
    await face(page, 'right');
    await page.evaluate(() => window.__sw.game.events.emit('use-key-item', 'poke_flute'));
    await expect.poll(() => textboxOpen(page)).toBe(true);
    await page.evaluate(() => {
      const { sound } = window.__sw.game;
      const play = sound.play;
      window.__played = [];
      sound.play = function (key, ...rest) { window.__played.push([key, performance.now()]); return play.call(this, key, ...rest); };
    });
    await expect.poll(async () => {
      if (await battleStatus(page)) return true;
      if (await textboxOpen(page)) await press(page, 'z');
      return false;
    }, { timeout: 30_000, intervals: [50] }).toBe(true);
    expect((await page.evaluate(() => window.__played)).map(([key]) => key).filter(key => /poke_flute/.test(key))).toHaveLength(1);

    // How dark the screen is when it goes.
    await page.evaluate(() => {
      const { game } = window.__sw;
      const map = game.scene.getScene(game.registry.get('map'));
      const fade = map.cameras.main.fadeEffect;
      window.__gone = [];
      game.events.on('poststep', () => {
        if (!map.characters.has('Route12Snorlax')) window.__gone.push(fade.alpha);
      });
    });
    await playBattle(page, choose ? { choose } : {});
    if (name === 'beaten') {
      await expect.poll(async () => (await texts(page)).at(-1), { timeout: 20_000 }).toContain('SNORLAX calmed down.');
      await readAll(page);
    }
    await waitBackOnMap(page);
    await expect.poll(() => page.evaluate(() => window.__gone.length)).toBeGreaterThan(0);
    await expect.poll(() => page.evaluate(() => window.__gone.at(-1))).toBe(0);
    expect(await page.evaluate(() => window.__gone[0])).toBeGreaterThan(0.9);
    await expect.poll(() => inputOn(page)).toBe(true);
    expect((await storeState(page)).flags.route12_snorlax).toBe(true);
    if (name === 'caught') expect((await texts(page)).join()).not.toContain('calmed down');
    expect(errors).toEqual([]);
  });
}
