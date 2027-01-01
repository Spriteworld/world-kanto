import { test, expect, launch, press, inputOn, teleport, playBattle, STRONG } from '@e2e/fixtures.js';

// Oak catching the player on the way out of Pallet Town, and the rival's ways in and out of Oak's lab.

/** Note the tile the character is made on and each one it steps onto, up to the last before it is removed. */
const track = (page, id) => page.evaluate((name) => {
  const tiles = window.__tiles = [];
  const { game } = window.__sw;
  let on = null;
  const tick = () => {
    const ge = game.scene.getScene(game.registry.get('map'))?.gridEngine;
    try {
      if (ge && ge !== on && ge.hasCharacter(name)) {
        on = ge;
        const { x, y } = ge.getPosition(name);
        tiles.push([x, y]);
        ge.positionChangeStarted().subscribe(({ charId, enterTile }) => {
          if (charId === name) tiles.push([enterTile.x, enterTile.y]);
        });
      }
    } catch { /* between maps */ }
    requestAnimationFrame(tick);
  };
  tick();
}, id);
const tiles = page => page.evaluate(() => window.__tiles);

/** The tile of an object on the map's interactions layer. */
const objectTile = (page, name) => page.evaluate((n) => {
  const { game } = window.__sw;
  const map = game.scene.getScene(game.registry.get('map'));
  const all = map.config.tilemap.objects.filter(l => l.name === 'interactions').flatMap(l => l.objects);
  const o = all.find(x => x.name === n);
  return o && [Math.floor(o.x / 32), Math.floor(o.y / 32)];
}, name);

test('Oak comes out of his lab after the player, and takes them back to it', async ({ page, errors }) => {
  test.setTimeout(100_000);
  await launch(page, 'scene:KantoWorld', { flags: { has_pokemon: false } });
  const [tx, ty] = await objectTile(page, 'PalletOakTakesPlayerToLab');
  const door = await objectTile(page, 'ProfessorLabWarp');
  await teleport(page, tx, ty + 2);
  await track(page, 'Oak');
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => inputOn(page)).toBe(false);
  await page.keyboard.up('ArrowUp');
  await expect.poll(async () => {
    await press(page, 'z');
    return page.evaluate(() => window.__sw.game.registry.get('map'));
  }, { timeout: 60_000, intervals: [300] }).toBe('KantoProfessorLab');
  const walked = await tiles(page);
  expect(walked[0]).toEqual(door);
  expect(errors).toEqual([]);
});

const DOOR = [7, 13]; // the tile inside the lab's door, where the player comes in

test('the rival comes in and leaves by the door when Oak hands out the Pokédex', async ({ page, errors }) => {
  await launch(page, 'scene:KantoProfessorLab', { flags: { has_pokemon: true, got_oaks_parcel: true }, bag: { oaks_parcel: 1 } });
  await track(page, 'Gary');
  await page.evaluate(() => {
    const { game } = window.__sw;
    game.scene.getScene(game.registry.get('map')).scene.restart({ playerLocation: { map: 'KantoProfessorLab', x: 7, y: 13, charLayer: 'ground' }, variant: 'oak_gives_dex' });
  });
  const gotDex = () => page.evaluate(() => window.__sw.store.state.game.gameFlags.has_pokedex);
  await expect.poll(async () => { await press(page, 'z'); return await gotDex() && inputOn(page); }, { timeout: 60_000, intervals: [150] }).toBe(true);
  const walked = await tiles(page);
  // Up the middle of the room, left once past the bookshelves (rows 8-10), then up beside the player.
  expect(walked.slice(0, 10)).toEqual([DOOR, [7, 12], [7, 11], [7, 10], [7, 9], [7, 8], [7, 7], [6, 7], [6, 6], [6, 5]]);
  expect(walked.slice(-1)).toEqual([DOOR]);
  expect(errors).toEqual([]);
});

test('the rival leaves by the door after the first battle', async ({ page, errors }) => {
  test.setTimeout(110_000);
  await launch(page, 'scene:KantoProfessorLab', { flags: { has_pokemon: true, rival_has_squirtle: true }, party: [STRONG] });
  await page.evaluate(() => {
    const { game } = window.__sw;
    const map = game.scene.getScene('KantoProfessorLab');
    map.mapPlugins.npc.addToScene('Gary', 'gary', { x: 6, y: 5 }, { id: 'Gary', 'facing-direction': 'right' });
    map.mapVars.first_battle = 'true';
    window.__sw.store.commit('game/SET_MAP_VAR', { map: 'KantoProfessorLab', key: 'first_battle', value: 'true' });
  });
  await track(page, 'Gary');
  await teleport(page, 7, 8);
  await page.keyboard.down('ArrowDown');
  await expect.poll(() => inputOn(page)).toBe(false);
  await page.keyboard.up('ArrowDown');
  await expect.poll(async () => {
    await press(page, 'z');
    return page.evaluate(() => window.__sw.game.scene.isActive('BattleScene') || window.__swEvents.some(e => /battle/.test(e.name)));
  }, { timeout: 20_000, intervals: [200] }).toBe(true);
  expect((await playBattle(page, { timeout: 60_000 })).result).toBeTruthy();
  await expect.poll(async () => {
    await press(page, 'z');
    return page.evaluate(() => window.__sw.game.scene.getScene('KantoProfessorLab').characters.has('Gary'));
  }, { timeout: 30_000, intervals: [200] }).toBe(false);
  expect((await tiles(page)).slice(-1)).toEqual([DOOR]);
  expect(errors).toEqual([]);
});
