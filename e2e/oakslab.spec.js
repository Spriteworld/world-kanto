import { test, expect, launch, waitForMap, teleport, press, step, player, playBattle, texts, textboxOpen, inputOn, STRONG } from '@e2e/fixtures.js';

// Prof. Oak's lab: choosing a starter, the rival's fight, a save made after it, and the Pokédex.

const LAB = 'KantoProfessorLab';

/** The lab's people and variables, and the picture box over the starter question. */
const lab = (page) => page.evaluate((key) => {
  const { game } = window.__sw;
  const s = game.scene.getScene(key);
  const ui = game.scene.getScene('OverworldUI');
  return {
    people: [...s.characters.keys()].filter(id => /^(Oak|Gary|pokeball)/.test(id)).sort(),
    vars: { ...s.mapVars },
    oak: s.characters.get('Oak')?.getFacingDirection?.() ?? null,
    pictures: ui.children.list.filter(o => o.type === 'Container' && o.list.some(c => /^pokemon-front-/.test(c.texture?.key ?? ''))).length,
  };
}, LAB);

const enterLab = (page, variant) => page.evaluate(([key, v]) => {
  window.__sw.game.scene.getScene(key).scene.start(key, { variant: v, playerLocation: { x: 7, y: 13, charLayer: 'ground' } });
}, [LAB, variant]);

/** Read through the script's text until `done` holds. X answers the nickname question. */
async function readUntil(page, done, tries = 200) {
  for (let i = 0; i < tries; i++) {
    if (await done()) return;
    if (await textboxOpen(page)) await press(page, /nickname/i.test(String((await texts(page)).at(-1))) ? 'x' : 'z');
    await page.waitForTimeout(150);
  }
  throw new Error(`the script never got there: ${JSON.stringify((await texts(page)).slice(-3))}`);
}
const free = async page => (await inputOn(page)) && !(await textboxOpen(page));

/** Continue a save made in the lab with these flags. */
async function continueSave(page, { variant, flags, mapVars = {} }) {
  await page.evaluate(([key, v, f, vars]) => {
    const { store, getGameDef } = window.__sw;
    const g = store.state.game;
    localStorage.setItem('sw_game_slot1', JSON.stringify({
      saveFormat: 2, seed: g.seed, playerName: 'TEST', currentMap: key, playerTile: { x: 7, y: 8, charLayer: 'ground' },
      gameFlags: { ...g.gameFlags, ...f }, mapVars: { [key]: vars }, mapVariant: v, gameDef: getGameDef(),
    }));
    window.__sw.game.scene.getScene('TitleScreen')._continueSlot(1);
  }, [LAB, variant, flags, mapVars]);
  await waitForMap(page, LAB);
}

test('the starter shows its picture, and after the rival\'s fight the player can walk out', async ({ page, errors }) => {
  test.setTimeout(300_000);
  await launch(page, `scene:${LAB}`, { party: [STRONG] }); // the usual PIKACHU's first move is TAIL WHIP
  await page.evaluate(() => { window.__sw.game.events.on('battle-start', (p) => { window.__vs = p.meta.vs?.opponent.sprite; }); });
  await enterLab(page, 'oak_gives_mon');
  await page.waitForTimeout(2500);
  await readUntil(page, () => free(page));

  await teleport(page, 9, 6);
  await press(page, 'ArrowUp');
  await press(page, 'z');
  await expect.poll(async () => (await lab(page)).pictures).toBe(1);
  if (process.env.SHOT) { await page.waitForTimeout(1500); await page.screenshot({ path: process.env.SHOT }); }
  await readUntil(page, async () => (await lab(page)).vars.first_battle === 'true' && await free(page));
  expect((await lab(page)).pictures).toBe(0);

  await teleport(page, 7, 8);
  await step(page, 'down').catch(() => {}); // the trigger takes the step over
  await expect.poll(async () => String((await texts(page)).at(-1))).toContain('Wait');
  expect((await player(page)).facing).toBe('up'); // the player turns to him as he calls
  await readUntil(page, () => page.evaluate(() => window.__sw.game.scene.isActive('BattleScene')));
  expect(await page.evaluate(() => window.__vs)).toBe('characters/trainer/gary.png'); // his VS screen
  await playBattle(page);
  await readUntil(page, async () => (await lab(page)).vars.first_battle === 'false' && !(await lab(page)).people.includes('Gary') && await free(page));

  await page.keyboard.down('ArrowDown');
  await expect.poll(() => page.evaluate(() => window.__sw.game.registry.get('map')), { timeout: 20_000 }).toBe('KantoWorld');
  await page.keyboard.up('ArrowDown');
  expect(errors).toEqual([]);
});

test('continuing a save made after the fight: one ball left, and the rival gone', async ({ page, errors }) => {
  await launch(page, `scene:${LAB}`);
  const flags = { has_pokemon: true, rival_has_charmander: true };
  await continueSave(page, { variant: 'oak_gives_mon', flags, mapVars: { first_battle: 'false', lock_lab: 'false' } });
  await expect.poll(async () => (await lab(page)).people).toEqual(['Oak', 'pokeball2']);
  expect(errors).toEqual([]);
});

test('continuing a save made before the fight: the rival is still waiting', async ({ page, errors }) => {
  await launch(page, `scene:${LAB}`);
  const flags = { has_pokemon: true, rival_has_squirtle: true };
  await continueSave(page, { variant: 'oak_gives_mon', flags, mapVars: { first_battle: 'true', lock_lab: 'false' } });
  await expect.poll(async () => (await lab(page)).people).toEqual(['Gary', 'Oak', 'pokeball1']);
  expect(errors).toEqual([]);
});

test('Oak faces the player after the Pokédex, and a save made then doesn\'t give it again', async ({ page, errors }) => {
  test.setTimeout(180_000);
  await launch(page, `scene:${LAB}`);
  await enterLab(page, 'oak_gives_dex');
  await page.waitForTimeout(2500);
  await readUntil(page, () => page.evaluate(() => window.__sw.store.state.game.gameFlags.has_pokedex === true));
  await expect.poll(async () => { if (await textboxOpen(page)) await press(page, 'z'); return (await lab(page)).oak; }).toBe('down');
  await readUntil(page, () => free(page));
  expect((await lab(page)).oak).toBe('down');

  await continueSave(page, { variant: 'oak_gives_dex', flags: { has_pokemon: true, has_pokedex: true } });
  await expect.poll(async () => (await lab(page)).people).toEqual(['Oak']);
  await page.waitForTimeout(1500);
  expect(await free(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('sent back from the door by Oak, the player still can\'t walk through him', async ({ page, errors }) => {
  await launch(page, `scene:${LAB}`);
  await enterLab(page, 'oak_gives_mon');
  await page.waitForTimeout(2500);
  await readUntil(page, () => free(page));
  await teleport(page, 7, 8);
  await step(page, 'down').catch(() => {}); // "Don't go away yet!"
  await readUntil(page, async () => (await player(page)).y === 8 && await free(page));
  expect((await player(page)).layer).toBe('ground');

  await page.keyboard.down('ArrowUp');
  await page.waitForTimeout(2000);
  await page.keyboard.up('ArrowUp');
  expect(await player(page)).toMatchObject({ x: 7, y: 5 }); // Oak is on y 4
  expect(errors).toEqual([]);
});
