import {
  test as base, expect, launch, setFlags, storeState, waitForMap, mapKey, step, teleport, findObjects,
  readAll, press, face, clearEvents, texts, textboxOpen, playBattle, inputOn, player, STRONG,
} from '@e2e/fixtures.js';

// The Sevii Islands' story and what lies past it (worlds/kanto/master/maps/frlg_sevii_story.py, _south.py, _legends.py).

const LEAD = { species: 25, level: 30 };
const BLAINE = { has_volcanobadge: true };

/** A script that can't find someone or somewhere only warns: here that fails the test. */
const test = base.extend({
  warnings: [async ({ page }, use) => {
    const seen = [];
    page.on('console', m => { if (m.type() === 'warning' && /\[ScriptRunner\]|Interactables::/.test(m.text())
      && !m.text().includes('no playerSpawn found')) seen.push(m.text()); });
    await use(seen);
    expect(seen, 'script warnings').toEqual([]);
  }, { auto: true }],
});

/** Open a map again with these flags set, the player next to one of its objects (people are placed when a map opens). */
async function reopen(page, map, flags = {}, near = null, [dx, dy] = [0, 1], variant = null) {
  await setFlags(page, flags);
  let playerLocation = null;
  if (near) {
    const { x, y } = await find(page, near);
    playerLocation = { x: x + dx, y: y + dy, charLayer: 'ground' };
  }
  await clearEvents(page);
  await page.evaluate(([k, at, v]) => {
    const { game } = window.__sw;
    game.scene.getScene(game.registry.get('map')).scene.start(k, { ...(at && { playerLocation: at }), ...(v && { variant: v }) });
  }, [map, playerLocation, variant]);
  await page.waitForTimeout(300);
  await expect.poll(() => mapKey(page), { timeout: 45_000 }).toBe(map);
}
const find = async (page, name) => {
  for (const type of ['npc', 'pkmn', 'warp', 'trigger', 'warpLocation', 'trainer', 'rockBarrier', 'playerSpawn']) {
    const o = (await findObjects(page, type)).find(q => q.name === name);
    if (o) return o;
  }
  throw new Error(`no ${name}`);
};
const variantOf = page => page.evaluate(() => {
  const { game } = window.__sw;
  return game.scene.getScene(game.registry.get('map'))?.config.variant ?? null;
});
const flags = async page => (await storeState(page)).flags;
const here = (page, name) => page.evaluate((n) => {
  const { game } = window.__sw;
  const s = game.scene.getScene(game.registry.get('map'));
  return s.gridEngine.hasCharacter(n) ? s.gridEngine.getPosition(n) : null;
}, name);
/** Talk to someone from a tile off them. */
async function talk(page, name, dx = 0, dy = 1) {
  await expect.poll(() => inputOn(page), { timeout: 20_000 }).toBe(true);
  const at = await here(page, name);
  expect(at, `${name} is there`).not.toBeNull();
  await teleport(page, at.x + dx, at.y + dy);
  await face(page, dy > 0 ? 'up' : dy < 0 ? 'down' : dx > 0 ? 'left' : 'right');
  await clearEvents(page);
  await press(page, 'z');
}

test('BILL brings the player from CINNABAR to CELIO, and the errand starts', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoWorld', { party: [LEAD], flags: BLAINE });
  const comes = await find(page, 'CinnabarBillComes');
  await teleport(page, comes.x + 1, comes.y + 2);
  await clearEvents(page);
  await step(page, 'up').catch(() => {});       // the scene takes over as the step lands
  const until = (check, timeout = 90_000) => expect.poll(async () => {
    if (await check()) return true;
    await press(page, 'z');
    return check();
  }, { timeout, intervals: [250] }).toBe(true);
  await until(async () => (await mapKey(page)) === 'KantoSeviiHarbor');
  await waitForMap(page, 'KantoSeviiHarbor');
  expect(await variantOf(page)).toBe('one_island');
  expect((await flags(page)).sevii_bill_leads).toBe(true);

  // Outside he leads the way, and in the Center he introduces CELIO.
  await reopen(page, 'KantoOneIslandPokemonCenterF1', { sevii_bill_leads: true });
  await until(async () => !!(await flags(page)).sevii_started);
  await until(() => inputOn(page));
  const { bag } = await storeState(page);
  expect(JSON.stringify(bag)).toMatch(/tri_pass/);
  expect(JSON.stringify(bag)).toMatch(/meteorite/);
  expect(await here(page, 'OneIslandBill')).not.toBeNull();
  await page.screenshot({ path: 'test-results/sevii-celio.png' });
  expect(errors).toEqual([]);
});

test('BILL waits outside CINNABAR GYM, and goes past the POKé MART if the player is busy', async ({ page, errors }) => {
  test.setTimeout(120_000);
  await launch(page, 'scene:KantoWorld', { party: [LEAD], flags: { ...BLAINE, noEncounters: true } });
  const gym = await find(page, 'CinnabarGymWarp');
  await teleport(page, gym.x, gym.y + 1);
  await clearEvents(page);
  // Where he stands, all through the scene: one entry a tile.
  await page.evaluate(() => {
    const { game } = window.__sw;
    const { gridEngine } = game.scene.getScene(game.registry.get('map'));
    window.__bill = [];
    window.__billTimer = setInterval(() => {
      if (!gridEngine.hasCharacter('CinnabarBill')) return;
      const { x, y } = gridEngine.getPosition('CinnabarBill');
      const last = window.__bill.at(-1);
      if (last?.x !== x || last?.y !== y) window.__bill.push({ x, y });
    }, 30);
  });
  await step(page, 'down').catch(() => {});     // the scene takes over as the step lands
  await expect.poll(() => here(page, 'CinnabarBill'), { timeout: 20_000 }).not.toBeNull();
  await page.screenshot({ path: 'test-results/sevii-bill-cinnabar.png' });
  await expect.poll(async () => {
    await press(page, 'x');                     // B reads on, and answers NO
    return !!(await flags(page)).sevii_bill_waiting && !(await here(page, 'CinnabarBill'));
  }, { timeout: 60_000, intervals: [250] }).toBe(true);
  const walked = await page.evaluate(() => { clearInterval(window.__billTimer); return window.__bill; });
  expect(walked[0]).toEqual({ x: gym.x, y: gym.y + 3 });
  // The MART's roof and walls: the four columns up to the gym door's own, from four tiles below it.
  expect(walked.filter(({ x, y }) => x <= gym.x && y >= gym.y + 4)).toEqual([]);
  expect(walked.at(-1).y).toBeGreaterThan(gym.y + 7);
  await expect.poll(() => inputOn(page)).toBe(true);
  expect(errors).toEqual([]);
});

test('the islands\' PCs only work once BILL has gone home', async ({ page, errors }) => {
  const away = { ...BLAINE, sevii_bill_came: true, sevii_started: true, sevii_bill_here: true };
  await launch(page, 'scene:KantoOneIslandPokemonCenterF1', { party: [LEAD], flags: away });
  const pc = (await findObjects(page, 'pokecenterComputer'))[0];
  const use = async () => {
    await expect.poll(() => inputOn(page)).toBe(true);
    await teleport(page, pc.x, pc.y + 1);
    await face(page, 'up');
    await clearEvents(page);
    await press(page, 'z');
  };
  await use();
  await expect.poll(async () => (await texts(page)).join()).toContain('The usual PC services');
  await readAll(page);
  await setFlags(page, { sevii_detour_finished: true });
  await use();
  await expect.poll(async () => (await texts(page)).join()).toMatch(/booted up/i);
  expect(errors).toEqual([]);
});

test('the ferry\'s ports follow the passes', async ({ page, errors }) => {
  await launch(page, 'scene:KantoOneIslandPokemonCenterF1', { party: [LEAD], flags: { ...BLAINE, sevii_started: true, sevii_rainbow_pass: true } });
  await reopen(page, 'KantoSeviiHarbor', {}, null, [0, 0], 'one_island');
  expect(await here(page, 'TwoIslandHarborSailor')).toBeNull();
  const menu = () => page.evaluate(() => {
    const p = window.__sw.game.scene.getScene('OverworldUI')._activeChoicePrompt;
    return p && { rows: p._choices.map(c => c.label), at: p._cursor };
  });
  await talk(page, 'OneIslandHarborSailor', 0, -1);
  await expect.poll(async () => { if (!(await menu())) await press(page, 'z'); return !!(await menu()); }, { intervals: [400] }).toBe(true);
  const { rows } = await menu();
  for (const port of ['VERMILION', 'TWO ISLAND', 'SEVEN ISLAND']) expect(rows.join()).toContain(port);
  expect(rows.join()).not.toMatch(/ONE ISLAND|NAVEL|BIRTH/);
  await page.screenshot({ path: 'test-results/sevii-ferry.png' });
  while ((await menu()).at !== rows.indexOf('TWO ISLAND')) await press(page, 'ArrowDown');
  await press(page, 'z');
  // The Seagallop crosses the sea before the other harbor opens.
  await expect.poll(async () => {
    if (await page.evaluate(() => window.__sw.game.scene.isActive('SeagallopScene'))) return true;
    await press(page, 'z');
    return false;
  }, { timeout: 30_000, intervals: [200] }).toBe(true);
  await page.waitForTimeout(700);
  await page.screenshot({ path: 'test-results/sevii-crossing.png' });
  await expect.poll(async () => {
    if (await variantOf(page) === 'two_island') return true;
    await press(page, 'z');
    return false;
  }, { timeout: 40_000, intervals: [300] }).toBe(true);
  await waitForMap(page, 'KantoSeviiHarbor');
  expect(await here(page, 'TwoIslandHarborSailor')).not.toBeNull();
  expect(await here(page, 'OneIslandHarborSailor')).toBeNull();
  expect(errors).toEqual([]);
});

test('CELIO takes the RUBY for the RAINBOW PASS, and the SAPPHIRE links the machine', async ({ page, errors }) => {
  test.setTimeout(120_000);
  const map = 'KantoOneIslandPokemonCenterF1';
  const done = { ...BLAINE, sevii_started: true, sevii_meteorite_given: true, sevii_detour_finished: true, defeated_rival_champion: true,
    national_dex: true, sevii_gem_quest: true };
  await launch(page, `scene:${map}`, { party: [LEAD], bag: { ruby: 1, tri_pass: 1 }, flags: done });
  await reopen(page, map, { recovered_ruby: true }, 'OneIslandPokemonCenterF1W0', [0, -1]);
  await waitForMap(page, map);
  await talk(page, 'OneIslandCelio');
  await readAll(page);
  let s = await storeState(page);
  expect(s.flags.sevii_rainbow_pass).toBe(true);
  expect(JSON.stringify(s.bag)).toMatch(/rainbow_pass/);
  expect(JSON.stringify(s.bag)).not.toMatch(/tri_pass|"ruby"/);

  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'sapphire', qty: 1 }));
  await setFlags(page, { recovered_sapphire: true });
  await talk(page, 'OneIslandCelio');
  await readAll(page);
  s = await storeState(page);
  expect(s.flags.sevii_linked).toBe(true);
  expect(s.flags.hide_cerulean_cave_guard).toBe(true);
  await page.screenshot({ path: 'test-results/sevii-linked.png' });
  expect(errors).toEqual([]);
});

for (const [map, name, key, level] of [
  ['KantoNavelRockBase', 'NavelRockLugia', 'lugia', 70],
]) {
  test(`${name} fights at level ${level}`, async ({ page, errors }) => {
    test.setTimeout(150_000);
    // Its PRESSURE takes 2 PP a hit and it can RECOVER: PSYCHIC's 10 PP can run out. THUNDERBOLT is strong against it.
    await launch(page, `scene:${map}`, { party: [{ ...STRONG, moves: ['thunderbolt'] }] });
    await talk(page, name);
    await playBattle(page);
    await readAll(page);
    await expect.poll(async () => (await flags(page))[`${key}_flew`]).toBe(true);
    expect(await here(page, name)).toBeNull();
    expect(errors).toEqual([]);
  });
}

test('HO-OH comes down to whoever walks up to it', async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoNavelRockSummit', { party: [STRONG] });
  const spot = await find(page, 'NavelRockHoOhComes');
  await teleport(page, spot.x, spot.y + 1);
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await playBattle(page);
  await readAll(page);
  await expect.poll(async () => (await flags(page)).ho_oh_flew).toBe(true);
  expect(errors).toEqual([]);
});

test('BIRTH ISLAND\'s stone moves ten times, then DEOXYS comes', async ({ page, errors }) => {
  test.setTimeout(240_000);
  await launch(page, 'scene:KantoWorld', { party: [STRONG] });
  const { x, y } = await find(page, 'BirthIslandStone');
  await teleport(page, x, y + 1);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/sevii-birth.png' });
  for (let i = 1; i <= 10; i++) {
    const to = (await findObjects(page, 'location-anchor')).find(o => o.name === `BirthIslandStone${i}`);
    await talk(page, 'BirthIslandStone');
    await expect.poll(() => here(page, 'BirthIslandStone'), { message: `touch ${i}` }).toEqual({ x: to.x, y: to.y });
    await expect.poll(() => inputOn(page)).toBe(true);
  }
  await talk(page, 'BirthIslandStone');
  await playBattle(page);
  await readAll(page);
  await expect.poll(async () => (await flags(page)).deoxys_flew).toBe(true);
  expect(errors).toEqual([]);
});

// Its trainers' teams come at the level of yours: a whole party wins, one with 1 HP loses.
for (const wins of [true, false]) test(`TRAINER TOWER: a single challenge, its first floor ${wins ? 'won' : 'lost, and back in the lobby'}`, async ({ page, errors }) => {
  test.setTimeout(150_000);
  await launch(page, 'scene:KantoTrainerTowerLobby', { party: wins ? Array(6).fill(STRONG) : [{ ...LEAD, hp: 1 }] });
  const desk = await find(page, 'TowerLobbyDesk');
  await teleport(page, desk.x, desk.y + 1);
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await expect.poll(async () => { await press(page, 'z'); return (await flags(page)).tower_single; }, { timeout: 40_000, intervals: [400] }).toBe(true);
  await expect.poll(async () => { if (!await inputOn(page)) await press(page, 'z'); return inputOn(page); }, { timeout: 20_000 }).toBe(true);

  await reopen(page, 'KantoTrainerTowerF1');
  await waitForMap(page, 'KantoTrainerTowerF1');
  await expect.poll(() => here(page, 'Tower1Trainer1')).not.toBeNull();
  const line = await find(page, 'Tower1Challenge');
  await teleport(page, line.x, line.y + line.h);
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await expect.poll(async () => { if (!(await texts(page)).length) return false; await press(page, 'z');
    return page.evaluate(() => !!window.__sw.game.scene.getScene('BattleScene')?.sys.isActive()); }, { timeout: 40_000, intervals: [300] }).toBe(true);
  expect((await playBattle(page)).result).toMatchObject({ outcome: wins ? 'win' : 'lose' });
  if (!wins) {
    await expect.poll(async () => { if (await textboxOpen(page)) await press(page, 'z'); return mapKey(page); }, { timeout: 40_000, intervals: [300] }).toBe('KantoTrainerTowerLobby');
    // The script goes on in the lobby with its last line.
    await clearEvents(page);
    await expect.poll(async () => (await texts(page)).join(' '), { timeout: 30_000 }).toMatch(/try again/i);
    await expect.poll(async () => { if (!await inputOn(page)) await press(page, 'z'); return inputOn(page); }, { timeout: 20_000 }).toBe(true);
    await waitForMap(page, 'KantoTrainerTowerLobby');
    expect((await flags(page)).tower_floor_1).not.toBe(true);
    expect((await storeState(page)).party[0].hp ?? 99).toBeGreaterThan(1);
    expect(errors).toEqual([]);
    return;
  }
  // The script goes on once the battle has faded out: read until its flag, then to its end.
  await expect.poll(async () => { if (await textboxOpen(page)) await press(page, 'z'); return (await flags(page)).tower_floor_1; }, { timeout: 40_000, intervals: [300] }).toBe(true);
  await expect.poll(async () => { if (!await inputOn(page)) await press(page, 'z'); return inputOn(page); }, { timeout: 20_000 }).toBe(true);
  expect(errors).toEqual([]);
});

for (const half of [0, 1]) test(`every building and cave of the islands opens (${half + 1}/2)`, async ({ page, errors }) => {
  test.setTimeout(300_000);
  await launch(page, 'scene:KantoOneIslandPokemonCenterF1', { party: [LEAD] });
  const keys = await page.evaluate(() => Object.keys(window.__sw.game.scene.keys).filter(k =>
    /^Kanto((One|Two|Three|Four|Five|Six|Seven)Island|MtEmber|Ember|Navel|Birth|Sevii|Trainer|Icefall|Lost|Dotted|Altering|Berry|Rocket|Resort|Pattern|Sevault|Tanoby|Monean|Liptoo|Weepth|Dilford|Scufib|Rixy|Viapois|Outcast|Ruin|Green)/.test(k)));
  // One map for the rooms that look the same: each of its variants is a place of its own.
  const variants = await page.evaluate(ks => ks.flatMap((k) => {
    const list = window.__sw.game.scene.keys[k].config.map?.properties?.find(p => p.name === 'map-settings')?.value.variants;
    return (list ?? [{ value: {} }]).map(v => [k, v.value.variant ?? null]);
  }), keys);
  for (const island of ['two', 'three', 'four', 'five', 'six', 'seven']) variants.push(['KantoPokemonCenter', `${island}_island`]);
  for (const island of ['three', 'four', 'six', 'seven']) variants.push(['KantoPokeMart', `${island}_island`]);
  expect(variants.length).toBeGreaterThan(90);
  for (const [key, variant] of variants.filter((k, i) => i % 2 === half)) {
    await reopen(page, key, {}, null, [0, 1], variant);
    await waitForMap(page, key);
    expect(await variantOf(page), key).toBe(variant);
    expect(await player(page), `${key} ${variant}`).toBeTruthy();
  }
  expect(errors).toEqual([]);
});

/** Press A until `check` holds. */
const readUntil = (page, check, timeout = 90_000) => expect.poll(async () => {
  if (await check()) return true;
  await press(page, 'z');
  return check();
}, { timeout, intervals: [250] }).toBe(true);
/** The Pokédex as if these species were seen and owned. */
const own = (page, last) => page.evaluate((n) => {
  const entries = {};
  for (let id = 1; id <= n; id++) entries[id] = { seen: true, caught: true };
  window.__sw.store.state.pokedex.entries = entries;
}, last);
const CHAMPION = { ...BLAINE, defeated_rival_champion: true, sevii_started: true, has_pokedex: true };

test('OAK meets the player in PALLET TOWN, and gives the NATIONAL DEX in his lab', async ({ page, errors }) => {
  test.setTimeout(240_000);
  await launch(page, 'scene:KantoHeroHouseF1', { party: [LEAD], flags: CHAMPION });
  await own(page, 70);
  const door = await find(page, 'PalletTownWarp');
  await teleport(page, door.x, door.y - 1);
  await step(page, 'down'); // onto the mat
  await step(page, 'down').catch(() => {}); // and out
  await expect.poll(() => mapKey(page), { timeout: 45_000 }).toBe('KantoWorld');
  await expect.poll(() => here(page, 'PalletOakVisits').catch(() => null), { timeout: 30_000 }).not.toBeNull(); // the map may still be loading
  await expect.poll(async () => (await texts(page)).join(' '), { timeout: 30_000 }).toMatch(/May I see it/);
  await page.screenshot({ path: 'test-results/sevii-oak-pallet.png' });
  await readUntil(page, async () => /ProfLab|ProfessorLab/.test(await mapKey(page)));
  await readUntil(page, async () => !!await here(page, 'DexRival').catch(() => null));
  expect(await here(page, 'Oak'), 'only one Oak').toBeNull();
  await readUntil(page, async () => !!(await flags(page)).national_dex);
  await page.screenshot({ path: 'test-results/sevii-national-dex.png' });
  await readUntil(page, () => inputOn(page));
  expect((await flags(page)).oak_leads_to_lab).toBe(false);
  expect(errors).toEqual([]);
});

test('SELPHY asks for a Pokémon the player has seen, and thanks them for it', async ({ page, errors }) => {
  test.setTimeout(120_000);
  const map = 'KantoResortGorgeousHouse';
  await launch(page, `scene:${map}`, { party: [LEAD], flags: { ...BLAINE, selphy_home: true } });
  await page.evaluate(() => { window.__sw.store.state.pokedex.entries = { 25: { seen: true, caught: true } }; });
  await reopen(page, map, { selphy_home: true });
  await waitForMap(page, map);
  await talk(page, 'ResortSelphy');
  await readAll(page);
  expect(await page.evaluate(() => window.__sw.store.state.game.gameVars.selphy_wish)).toBe(25);
  expect((await flags(page)).selphy_waits).toBe(true);
  await talk(page, 'ResortSelphy');
  await expect.poll(async () => { if (await here(page, 'ResortButler')) return true; await press(page, 'z'); return false; }, { timeout: 20_000, intervals: [250] }).toBe(true);
  await page.screenshot({ path: 'test-results/sevii-selphy.png' });
  await readUntil(page, () => inputOn(page));
  const { bag } = await storeState(page);
  expect(JSON.stringify(bag)).toMatch(/luxury_ball|pearl|stardust|star_piece|nugget|rare_candy/);
  expect((await flags(page)).selphy_waits).toBe(false);
  expect(errors).toEqual([]);
});

test('the door in RUIN VALLEY reads CUT in braille, and CUT opens it', async ({ page, errors }) => {
  test.setTimeout(120_000);
  await launch(page, 'scene:KantoWorld', { party: [{ ...LEAD, moves: [{ id: 15 }] }], flags: { has_cascadebadge: true, has_cut: true } });
  const door = await find(page, 'RuinValleyDoor');
  await teleport(page, door.x, door.y + 1);
  await face(page, 'up');
  await page.waitForTimeout(800);
  await press(page, 'z');
  const dots = () => page.evaluate(() => window.__sw.game.scene.getScene('OverworldUI').textbox?._dots?.length ?? 0);
  await readUntil(page, async () => (await dots()) > 0, 20_000);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'test-results/sevii-braille.png' });
  await readUntil(page, () => inputOn(page));
  expect(await page.evaluate(async () => {
    const { FIELD_MOVES } = await import('/src/utilities/fieldMoves.js');
    const { fieldFor } = await import('/src/utilities/keyItemUse.js');
    const field = fieldFor(window.__sw.game.scene.getScene('OverworldUI'));
    const no = FIELD_MOVES[15].refuse(field);
    if (!no) FIELD_MOVES[15].use(field);
    return no;
  })).toBeNull();
  await expect.poll(async () => (await flags(page)).dotted_hole_open).toBe(true);
  await readUntil(page, () => inputOn(page));
  expect(errors).toEqual([]);
});
