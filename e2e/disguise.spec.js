import { test, expect, launch, teleport, face, press, closeText, playBattle, waitForBattleInput, waitBackOnMap, STRONG } from '@e2e/fixtures.js';

// Fuchsia Gym's trainers go about as KOGA until they battle (`disguise`, docs/map_building.md).

const look = (page, name) => page.evaluate((n) => {
  const { game } = window.__sw;
  const { char } = game.scene.getScene('KantoFushsiaGym').mapPlugins.trainer.trainers.find(t => t.obj.name === n);
  return { worn: char.config.texture, drawn: char.texture.key, tinted: char.tintFill };
}, name);

test("a pupil of KOGA's looks like him until the battle, then like themselves for good", async ({ page }, info) => {
  await launch(page, 'scene:KantoFushsiaGym', { party: [STRONG], flags: { has_pokemon: true }, gameDef: { trainerSight: 'blind' } });
  const name = 'FushsiaGymJuggler3';
  await expect.poll(() => look(page, name)).toEqual({ worn: 'koga', drawn: 'koga', tinted: false });
  const at = await page.evaluate((n) => {
    const { game } = window.__sw;
    const s = game.scene.getScene('KantoFushsiaGym');
    const { char } = s.mapPlugins.trainer.trainers.find(t => t.obj.name === n);
    const { x, y } = char.getPosition();
    return [['up', 0, 1], ['left', 1, 0], ['right', -1, 0], ['down', 0, -1]]
      .map(([dir, dx, dy]) => ({ dir, x: x + dx, y: y + dy })).find(t => !s.gridEngine.isBlocked(t, char.getCharLayer?.() ?? s.gridEngine.getCharLayer('player')));
  }, name);
  // The sound of the disguise coming off is there to play.
  await page.evaluate(() => {
    const { sound } = window.__sw.game;
    window.__played = [];
    const play = sound.play.bind(sound);
    sound.play = (key, ...rest) => { window.__played.push(key); return play(key, ...rest); };
  });
  await teleport(page, at.x, at.y);
  await face(page, at.dir);
  await page.screenshot({ path: info.outputPath('disguised.png') });
  await press(page, 'z');
  await page.waitForTimeout(1500);
  expect((await look(page, name)).worn).toBe('koga'); // still, as they speak
  await closeText(page);
  await expect.poll(() => look(page, name), { intervals: [30] }).toEqual({ worn: 'rocker', drawn: 'rocker', tinted: false });
  await page.screenshot({ path: info.outputPath('revealed.png') });
  expect((await page.evaluate(() => window.__played)).some(k => k.includes('ball_open'))).toBe(true);
  await waitForBattleInput(page);
  await page.screenshot({ path: info.outputPath('battle.png') });
  expect((await playBattle(page)).phase).toBe('ended');
  await waitBackOnMap(page, 'KantoFushsiaGym');
  expect((await look(page, name)).worn).toBe('rocker');
  expect((await look(page, 'FushsiaGymTamer')).worn).toBe('koga');
  await page.screenshot({ path: info.outputPath('beaten.png') });
});
