import {
  test, expect, launch, teleport, player, clearEvents, texts, inputOn, findObjects, waitForMap, mapKey, step, talkTo, readAll,
} from '@e2e/fixtures.js';

// Cycling Road (docs/map_building.md, bikeSlope; worlds/kanto/master/maps/frlg_cycling.py).

const inBag = (page, id) => page.evaluate(i => JSON.stringify(window.__sw.store.state.bag).includes(`"${i}"`), id);
const onBike = page => page.evaluate(() => window.__sw.store.state.game.onBike);
const useBike = page => page.evaluate(() => { window.__sw.game.events.emit('use-key-item', 'bicycle'); });
const noEncounters = page => page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
// The test boot puts a BICYCLE in the bag (Preload.js, has_bike); a new game doesn't.
const emptyBag = page => page.evaluate(() => { window.__sw.store.commit('bag/RESET'); });
const quest = page => page.evaluate(() => window.__sw.store.state.quests.byId.bike_voucher?.status);
const triggers = async page => (await findObjects(page, 'trigger')).filter(t => t.name.includes('NeedBike')).sort((a, b) => a.y - b.y);

for (const [scene, wait, no] of [
  ['KantoRoute16NorthEntranceF1', 'wait up', 'No pedestrians'],
  ['KantoRoute18EastEntranceF1', 'xcuse me', 'BICYCLE'],
]) {
  test(`${scene}: the guard sends a walker back and lets the BICYCLE by`, async ({ page, errors }) => {
    await launch(page, `scene:${scene}`);
    await emptyBag(page);
    const spots = await triggers(page);
    expect(spots).toHaveLength(5);
    const [top] = spots;
    const at = spots[2];
    await teleport(page, at.x + 1, at.y);
    await clearEvents(page);
    await step(page, 'left');
    const said = await readAll(page);
    expect(said.toLowerCase()).toContain(wait.toLowerCase());
    expect(said.toLowerCase()).toContain(no.toLowerCase());
    expect((await texts(page)).length).toBe(2);
    expect(await player(page)).toMatchObject({ x: top.x + 1, y: top.y });

    await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { name: 'bicycle', qty: 1 }));
    await teleport(page, at.x + 1, at.y);
    await clearEvents(page);
    await step(page, 'left');
    await page.waitForTimeout(500);
    expect(await texts(page)).toEqual([]);
    expect(await inputOn(page)).toBe(true);
  });
}

test('coming out onto the road puts the player on the bike for good', async ({ page, errors }) => {
  await launch(page, 'scene:KantoRoute16NorthEntranceF1', { bag: { bicycle: 1 } });
  await noEncounters(page);
  const door = (await findObjects(page, 'warp')).find(w => w.name === 'Route16NorthEntranceF1Warp2');
  await teleport(page, door.x + 1, door.y);
  await page.keyboard.down('ArrowLeft');
  await expect.poll(() => mapKey(page)).toBe('KantoWorld');
  await page.keyboard.up('ArrowLeft');
  await waitForMap(page, 'KantoWorld');
  await expect.poll(() => onBike(page)).toBe(true);
  await clearEvents(page);
  await useBike(page);
  await expect.poll(async () => (await texts(page)).join()).toContain("can't dismount your BIKE");
  expect(await onBike(page)).toBe(true);
});

test('Route 17 rolls the bike south; B holds it, and climbing is slow', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld', { bag: { bicycle: 1 } });
  await noEncounters(page);
  const top = await page.evaluate(() => {
    const { game } = window.__sw;
    const map = game.scene.getScene(game.registry.get('map'));
    const open = (x, y) => map.mapPlugins.bikeslope.slopeAt(x, y) && !map.gridEngine.isBlocked({ x, y }, map.gridEngine.getCharLayer('player')) && !map.isWaterTile?.(x, y);
    const y0 = Math.min(...map.mapPlugins.bikeslope._rects.map(r => r.y0));
    for (let y = y0; y < y0 + 150; y++) {
      for (let x = 140; x < 192; x++) if (Array.from({ length: 12 }, (_, i) => open(x, y + i)).every(Boolean)) return { x, y };
    }
    return null;
  });
  expect(top).not.toBeNull();
  await teleport(page, top.x, top.y);
  await page.keyboard.down('x');
  await useBike(page);
  await expect.poll(() => onBike(page)).toBe(true);
  await page.waitForTimeout(600);
  expect(await player(page)).toMatchObject(top);

  await page.keyboard.up('x');
  await expect.poll(async () => (await player(page)).y).toBeGreaterThanOrEqual(top.y + 6);
  await page.keyboard.down('ArrowUp');
  await expect.poll(() => page.evaluate(() => {
    const { game } = window.__sw;
    const { gridEngine } = game.scene.getScene(game.registry.get('map'));
    return [gridEngine.getFacingDirection('player'), gridEngine.getSpeed('player')];
  })).toEqual(['up', 4]);
  const { y } = await player(page);
  await expect.poll(async () => (await player(page)).y).toBeLessThan(y);
  await page.keyboard.up('ArrowUp');
  await expect.poll(async () => (await player(page)).y).toBeGreaterThan(y);
});

test('the BIKE VOUCHER swaps for the BICYCLE', async ({ page, errors }) => {
  await launch(page, 'scene:KantoCeruleanCityBikeShop');
  await emptyBag(page);
  await talkTo(page, 'BikeShopMan');
  expect(await readAll(page)).toContain("can't afford it");
  expect(await inBag(page, 'bicycle')).toBe(false);

  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { name: 'bike_voucher', qty: 1 }));
  expect(await quest(page)).toBe('active');
  await talkTo(page, 'BikeShopMan');
  await readAll(page);
  expect(await inBag(page, 'bicycle')).toBe(true);
  expect(await inBag(page, 'bike_voucher')).toBe(false);
  expect(await quest(page)).toBe('done');
});

test('the Fan Club\'s chairman gives the BIKE VOUCHER once', async ({ page, errors }) => {
  await launch(page, 'scene:KantoVermilionCityPokemonFanClub');
  await emptyBag(page);
  await talkTo(page, 'FanClubGentleman');
  await readAll(page);
  expect(await inBag(page, 'bike_voucher')).toBe(true);
  expect(await quest(page)).toBe('active');
  await talkTo(page, 'FanClubGentleman');
  await readAll(page);
  expect((await texts(page)).length).toBe(1);
});
