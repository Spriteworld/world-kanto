import {
  test, step, expect, launch, press, player, teleport, face, setFlags, isFree, playBattle, waitBackOnMap, clearEvents, texts,
  STRONG, storeState, inputOn, tap, readAll, standFacing, mapKey, battleStatus, textboxOpen, waitForMap, waitIdle, findObjects,
} from '@e2e/fixtures.js';

// Kanto's locked doors (worlds/kanto/master/maps/frlg_doors.py), elevators (interactables/elevator.js) and the signposts
// read by walking into them (interactables/sign.js).

const lastText = async page => (await texts(page)).at(-1) ?? '';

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
  for (let i = 0; i < Math.abs(down); i++) await press(page, down > 0 ? 'ArrowDown' : 'ArrowUp');
  await press(page, 'z');
}

/** Read away a text without a menu. */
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
    await page.waitForTimeout(600); // a slow frame can close it late: a second press would answer the next text
    return closed();
  }, { timeout: 30_000, intervals: [100] }).toBe(true);
}

const quiet = page => page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
/** Stand at (x, y) facing `dir` and press A. */
async function pressAt(page, x, y, dir = 'up') {
  await clearEvents(page);
  await teleport(page, x, y);
  await face(page, dir);
  await page.waitForTimeout(150);
  await press(page, 'z');
}
const flag = async (page, key) => (await storeState(page)).flags[key] === true;
const free = (page, tiles) => Promise.all(tiles.map(([x, y]) => isFree(page, x, y)));
const go = (page, key) => page.evaluate((k) => {
  const { game } = window.__sw;
  game.scene.getScene(game.registry.get('map')).scene.start(k);
}, key);
/** Hold `key` until the map is another one. */
async function walkOut(page, key) {
  const from = await mapKey(page);
  await waitIdle(page);
  await page.waitForTimeout(400);
  await expect.poll(() => page.evaluate(() => window.__sw.game.registry.get('player_input') !== false)).toBe(true);
  await page.keyboard.down(key);
  await expect.poll(() => page.evaluate(() => window.__sw.game.registry.get('player_input')), { timeout: 20_000 }).toBe(false);
  await page.keyboard.up(key);
  await expect.poll(() => mapKey(page), { timeout: 30_000 }).not.toBe(from);
  const to = await mapKey(page);
  await waitForMap(page, to);
  return to;
}

test.describe('doors', () => {
  test('Silph Co.: a door needs the CARD KEY, and stays open', async ({ page, errors }) => {
    const DOOR = [[5, 8], [6, 8], [5, 9], [6, 9]];
    await launch(page, 'scene:KantoSilphCoF2', { party: [STRONG] });
    expect(await free(page, DOOR)).toEqual([false, false, false, false]);
    await page.screenshot({ path: 'test-results/silph-shut.png' });
    await pressAt(page, 5, 10);
    await read(page, 'It needs a CARD KEY!');
    expect(await flag(page, 'silph_2f_door_1')).toBe(false);

    await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'card_key', qty: 1 }));
    await pressAt(page, 5, 10);
    await read(page, 'The CARD KEY opened the door!');
    await expect.poll(() => flag(page, 'silph_2f_door_1')).toBe(true);
    await expect.poll(() => free(page, DOOR)).toEqual([true, true, true, true]);
    expect(await free(page, [[5, 15], [6, 15]])).toEqual([false, false]); // the other door
    await page.keyboard.down('ArrowUp');
    await expect.poll(async () => (await player(page)).y, { timeout: 15_000 }).toBeLessThan(8);
    await page.keyboard.up('ArrowUp');
    await waitIdle(page);

    await go(page, 'KantoSilphCoF3');
    await waitForMap(page, 'KantoSilphCoF3');
    await go(page, 'KantoSilphCoF2');
    await waitForMap(page, 'KantoSilphCoF2');
    expect(await free(page, DOOR)).toEqual([true, true, true, true]);
    await page.screenshot({ path: 'test-results/silph-open.png' });
    expect(errors).toEqual([]);
  });

  test('Pokémon Mansion: a statue\'s switch swaps the doors on every floor', async ({ page, errors }) => {
    await launch(page, 'scene:KantoPokemonMansionF1', { party: [STRONG] });
    await quiet(page);
    const shut = [22, 11];
    const open = [31, 19];
    expect(await free(page, [shut, open])).toEqual([false, true]);
    await pressAt(page, 5, 6);
    await choose(page, 'Press it?');
    await read(page, "Who wouldn't?");
    await expect.poll(() => flag(page, 'pokemon_mansion_switch_state')).toBe(true);
    await expect.poll(() => free(page, [shut, open])).toEqual([true, false]);
    await waitIdle(page);

    await go(page, 'KantoPokemonMansionF2');
    await waitForMap(page, 'KantoPokemonMansionF2');
    expect(await free(page, [[24, 15], [12, 7]])).toEqual([true, false]);
    await pressAt(page, 2, 17);
    await choose(page, 'Press it?');
    await read(page, "Who wouldn't?");
    await expect.poll(() => flag(page, 'pokemon_mansion_switch_state')).toBe(false);
    await expect.poll(() => free(page, [[24, 15], [12, 7]])).toEqual([false, true]);
    expect(errors).toEqual([]);
  });

  test('Cinnabar Gym: a right answer opens the door, a wrong one is a battle that opens it', async ({ page, errors }) => {
    test.setTimeout(240_000);
    await launch(page, 'scene:KantoCinnabarGym', { party: [STRONG], flags: { has_volcanobadge: false } });
    expect(await free(page, [[26, 9], [17, 9]])).toEqual([false, false]);
    await pressAt(page, 22, 11);
    await read(page, 'Quiz!');
    await choose(page, 'CATERPIE');
    await read(page, 'absolutely correct');
    await expect.poll(() => flag(page, 'cinnabar_gym_quiz_1')).toBe(true);
    await expect.poll(() => isFree(page, 26, 9)).toBe(true);
    await expect.poll(() => inputOn(page), { timeout: 20_000 }).toBe(true); // the first quiz's script is over
    await waitIdle(page);

    await pressAt(page, 15, 3);
    await read(page, 'Quiz!');
    await choose(page, 'nine certified');
    await read(page, 'Bad call!');
    await expect.poll(async () => { // the trainer's own words first
      if (await battleStatus(page)) return true;
      if (await textboxOpen(page)) await press(page, 'z');
      return false;
    }, { timeout: 40_000, intervals: [300] }).toBe(true);
    await playBattle(page);
    await waitBackOnMap(page);
    await expect.poll(() => flag(page, 'trainer_defeated_CinnabarGymNerd3'), { timeout: 60_000 }).toBe(true);
    await expect.poll(() => isFree(page, 17, 9), { timeout: 60_000 }).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Cinnabar Gym: the trainer a wrong answer sends goes round the following Pokémon', async ({ page, errors }) => {
    await launch(page, 'scene:KantoCinnabarGym', { party: [STRONG], flags: { has_volcanobadge: false, cinnabar_gym_quiz_1: true, follower_pokemon: true } });
    await teleport(page, 15, 6);
    await step(page, 'up'); // the lead comes out behind the player
    await step(page, 'up');
    await step(page, 'up');
    const spots = () => page.evaluate(() => {
      const s = window.__sw.game.scene.getScene('KantoCinnabarGym');
      const at = id => (s.gridEngine.hasCharacter(id) ? s.gridEngine.getPosition(id) : null);
      const nerd = s.mapPlugins.trainer.trainers.find(t => t.obj.name === 'CinnabarGymNerd3').char.config.id;
      return { mon: at('playerMon'), nerd: at(nerd), player: at('player') };
    });
    await expect.poll(async () => (await spots()).mon).toEqual({ x: 15, y: 4 });
    await page.evaluate(() => {
      const s = window.__sw.game.scene.getScene('KantoCinnabarGym');
      window.__met = [];
      s.gridEngine.positionChangeStarted().subscribe(({ charId, enterTile }) => {
        const mon = s.gridEngine.getPosition('playerMon');
        if (/Nerd3/.test(charId) && enterTile.x === mon.x && enterTile.y === mon.y) window.__met.push(enterTile);
      });
    });
    await press(page, 'z');
    await read(page, 'Quiz!');
    await choose(page, 'nine certified');
    await read(page, 'Bad call!');
    await expect.poll(async () => (await texts(page)).join(' '), { timeout: 20_000 }).toContain('studied');
    await page.screenshot({ path: 'test-results/quiz-follower.png' });
    const { mon, nerd, player: me } = await spots();
    expect(nerd).not.toEqual(mon);
    expect(Math.abs(nerd.x - me.x) + Math.abs(nerd.y - me.y)).toBe(1);
    expect(await page.evaluate(() => window.__met)).toEqual([]);
    expect(errors).toEqual([]);
  });

  test('Cinnabar Gym: beating BLAINE opens every door', async ({ page, errors }) => {
    await launch(page, 'scene:KantoCinnabarGym', { party: [STRONG], flags: { has_volcanobadge: false } });
    const all = [[26, 9], [17, 9], [17, 16], [11, 22], [5, 17], [5, 9]];
    expect(await free(page, all)).toEqual(all.map(() => false));
    await setFlags(page, { has_volcanobadge: true });
    await expect.poll(() => free(page, all)).toEqual(all.map(() => true));
    expect(errors).toEqual([]);
  });

  test('Rocket Hideout: GIOVANNI\'s barrier goes once both grunts are beaten', async ({ page, errors }) => {
    await launch(page, 'scene:KantoRocketHideoutBF4', { party: [STRONG] });
    const wall = [[17, 13], [18, 13]];
    expect(await free(page, wall)).toEqual([false, false]);
    await setFlags(page, { trainer_defeated_RocketHideoutBF4Grunt: true });
    await page.waitForTimeout(400);
    expect(await free(page, wall)).toEqual([false, false]);
    await setFlags(page, { trainer_defeated_RocketHideoutBF4Grunt2: true });
    await expect.poll(() => free(page, wall)).toEqual([true, true]);
    expect(errors).toEqual([]);
  });
});

test.describe('elevators', () => {
  test('Silph Co.: in on 2F, out on 2F; ride to 7F and that is where the door leads', async ({ page, errors }) => {
    test.setTimeout(180_000);
    await launch(page, 'scene:KantoSilphCoF2', { party: [STRONG] });
    await teleport(page, 22, 4);
    expect(await walkOut(page, 'ArrowUp')).toBe('KantoSilphCoElevator');
    expect(await walkOut(page, 'ArrowDown')).toBe('KantoSilphCoF2');
    expect(await player(page)).toMatchObject({ x: 22 });
    await waitIdle(page);

    await teleport(page, 22, 4);
    expect(await walkOut(page, 'ArrowUp')).toBe('KantoSilphCoElevator');
    await waitIdle(page);
    await pressAt(page, 1, 2, 'left');
    await expect.poll(() => lastText(page)).toContain('Now on: 2F');
    await page.waitForTimeout(500);
    await page.screenshot({ path: 'test-results/elevator-menu.png' });
    await choose(page, 'Which floor', -5); // the cursor starts at 2F
    await expect.poll(() => page.evaluate(() => window.__sw.store.state.game.cameFromMap)).toBe('KantoSilphCoF7');
    expect(await page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').textbox._bg.visible)).toBe(false);
    await expect.poll(() => page.evaluate(() => window.__sw.game.registry.get('player_input')), { timeout: 20_000, intervals: [50] }).toBe(true);
    expect(await page.evaluate(() => window.__sw.game.sound.sounds.filter(x => x.key === 'sfx-elevator' && x.isPlaying).length)).toBe(0);
    await teleport(page, 2, 4);
    expect(await walkOut(page, 'ArrowDown')).toBe('KantoSilphCoF7');
    expect(await player(page)).toMatchObject({ x: 23 });
    expect(errors).toEqual([]);
  });

  test('Rocket Hideout: the beaten grunt says he dropped the LIFT KEY, and there it is', async ({ page, errors }) => {
    test.setTimeout(240_000);
    await launch(page, 'scene:KantoRocketHideoutBF4', { party: [STRONG] });
    const grunt = (await findObjects(page, 'trainer')).find(o => o.name === 'RocketHideoutBF4Grunt1');
    await clearEvents(page);
    await standFacing(page, grunt.x, grunt.y);
    await expect.poll(async () => { await tap(page, 'z'); return !!(await battleStatus(page)); }, { timeout: 60_000, intervals: [700] }).toBe(true);
    await playBattle(page);
    await expect.poll(async () => { await tap(page, 'z'); return (await texts(page)).join(' '); }, { timeout: 60_000, intervals: [700] })
      .toContain('I dropped the LIFT KEY!');
    await page.screenshot({ path: 'test-results/lift-key.png' });
    await readAll(page);
    const key = (await findObjects(page, 'item')).find(o => o.props.item === 'lift_key');
    await expect.poll(() => page.evaluate(id => [...window.__sw.game.scene.getScene('KantoRocketHideoutBF4').characters.values()]
      .some(c => c.config?.overworldKey === id), key.name)).toBe(true);
    expect(errors).toEqual([]);
  });

  test('Rocket Hideout: it needs the LIFT KEY', async ({ page, errors }) => {
    await launch(page, 'scene:KantoRocketHideoutElevator');
    await pressAt(page, 1, 2, 'left');
    await read(page, 'need a key');
    await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'lift_key', qty: 1 }));
    await waitIdle(page);
    await pressAt(page, 1, 2, 'left');
    await expect.poll(() => lastText(page)).toContain('Which floor do you want?');
    expect(errors).toEqual([]);
  });
});

test.describe('walking into a signpost', () => {
  const open = page => page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').textbox._bg.visible);

  test('opens its text, and walking off closes it', async ({ page, errors }) => {
    await launch(page, 'scene:KantoPalletTown');
    await quiet(page);
    const signs = (await findObjects(page, 'sign')).filter(o => o.props['walk-into']);
    let at;
    for (const s of signs) {
      if (await isFree(page, s.x, s.y + 1) && await isFree(page, s.x - 1, s.y) && await isFree(page, s.x - 1, s.y + 1)) { at = s; break; }
    }
    expect(at).toBeTruthy();

    // from beside it, nothing
    await teleport(page, at.x - 1, at.y);
    await face(page, 'right');
    await clearEvents(page);
    await press(page, 'ArrowRight', 800);
    expect(await texts(page)).toEqual([]);

    await teleport(page, at.x, at.y + 1);
    await face(page, 'up');
    await clearEvents(page);
    await page.keyboard.down('ArrowUp');
    await expect.poll(() => open(page)).toBe(true);
    await page.waitForTimeout(500);
    await page.keyboard.up('ArrowUp');
    expect(await texts(page)).toHaveLength(1);
    await page.screenshot({ path: 'test-results/signpost.png' });
    await page.waitForTimeout(500);
    expect(await open(page)).toBe(true);

    await page.keyboard.down('ArrowLeft');
    await expect.poll(async () => (await player(page)).x, { timeout: 15_000 }).toBeLessThan(at.x);
    await page.keyboard.up('ArrowLeft');
    expect(await open(page)).toBe(false);
    expect(errors).toEqual([]);
  });
});
