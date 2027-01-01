import {
  test, expect, launch, press, talkTo, readAll, storeState, teleport, face, clearEvents, inputOn, waitForMap, setFlags, fullParty, texts, pickMon,
} from '@e2e/fixtures.js';

// People who give, sell or revive something once (worlds/kanto/master/maps/frlg_gifts.py).

const LEAD = { species: 25, level: 30 };
const start = (page, key, setup = {}) => launch(page, `scene:Kanto${key}`, { party: [LEAD], ...setup });
const held = async (page, id) => Object.values((await storeState(page)).bag).flat().find(e => e?.id === id)?.quantity
  ?? (Object.values((await storeState(page)).bag).flat().some(e => e?.id === id) ? 1 : 0);
const here = page => page.evaluate(() => [...window.__sw.game.scene.getScene(window.__sw.game.registry.get('map')).characters.keys()]);
const reenter = async (page, key) => {
  await page.evaluate(k => window.__sw.game.scene.getScene(k).scene.restart(), `Kanto${key}`);
  await page.waitForTimeout(500);
  await waitForMap(page, `Kanto${key}`);
};
/** Talk, press A through it all (a "nickname?" gets NO), and return what was said. */
const talk = async (page, name) => { await talkTo(page, name); return readAll(page); };
const quest = (page, id) => page.evaluate(i => window.__sw.store.state.quests.byId[i], id);
const noNicknames = page => page.evaluate(() => window.__sw.store.commit('game/SET_NICKNAME_MODE', 'off'));
/** Stand below a tile and press A. */
const useTile = async (page, x, y) => {
  await teleport(page, x, y + 1);
  await face(page, 'up');
  await clearEvents(page);
  await press(page, 'z');
};

test('the MAGIKARP salesman takes 500 and gives no refunds', async ({ page, errors }) => {
  await start(page, 'PokemonCenter', { money: 499 });
  await noNicknames(page);
  await page.evaluate(() => window.__sw.game.scene.getScene('KantoPokemonCenter').scene.restart({
    playerLocation: { map: 'KantoPokemonCenter', x: 8, y: 8, charLayer: 'ground' }, variant: 'mtmoon' }));
  await expect.poll(async () => (await here(page)).join()).toContain('Balding');
  await waitForMap(page, 'KantoPokemonCenter');
  expect(await talk(page, 'MtmoonBaldingMan')).toContain('500');
  expect((await storeState(page)).party).toHaveLength(1);
  await page.evaluate(() => { window.__sw.store.state.game.money = 700; });
  await talk(page, 'MtmoonBaldingMan');
  const s = await storeState(page);
  expect([s.money, s.party[1]?.species, s.party[1]?.level]).toEqual([200, 129, 5]);
  await talk(page, 'MtmoonBaldingMan');
  expect((await storeState(page)).party).toHaveLength(2);
  expect(errors).toEqual([]);
});

for (const [map, who, item] of [
  ['CeladonMansionF1', 'OldWoman', 'tea'], ['VermilionCityHouse1', 'Fisher', 'old_rod'], ['FuchsiaCityHouse2', 'Fisher', 'good_rod'],
  ['Route12FishingHouse', 'Fisher', 'super_rod'], ['SaffronCityMrPsychicsHouse', 'BaldingMan', 'tm29_psychic'],
  ['Route12NorthEntranceF2', 'Lass', 'tm27_return'], ['SilphCoF11', 'OldMan2', 'master_ball'],
]) {
  test(`${map} gives ${item} once`, async ({ page, errors }) => {
    await start(page, map);
    await talk(page, who);
    expect(await held(page, item)).toBe(1);
    await talk(page, who);
    expect(await held(page, item)).toBe(1);
    expect(errors).toEqual([]);
  });
}

test('the vending machine sells a drink, and the thirsty girl swaps it for a TM', async ({ page, errors }) => {
  await start(page, 'CeladonCityDepartmentStoreRoof', { money: 1000 });
  await useTile(page, 30, 15); // the map is drawn with sky around it
  await readAll(page);
  expect([await held(page, 'fresh_water'), (await storeState(page)).money]).toEqual([1, 800]);
  await talk(page, 'LittleGirl');
  expect([await held(page, 'fresh_water'), await held(page, 'tm16_light_screen')]).toEqual([0, 1]);
  await talk(page, 'LittleGirl'); // no drink left
  expect(errors).toEqual([]);
});

test('the lab revives a fossil once the player has been out and back', async ({ page, errors }) => {
  await start(page, 'CinnabarIslandPokemonLabExperimentRoom', { bag: { dome_fossil: 1 } });
  await noNicknames(page);
  await talk(page, 'Scientist');
  expect(await held(page, 'dome_fossil')).toBe(0);
  expect(await quest(page, 'fossil')).toMatchObject({ status: 'active', stage: 1 });
  await talk(page, 'Scientist');
  expect((await storeState(page)).party).toHaveLength(1);
  await page.evaluate(() => {
    const m = window.__sw.game.scene.getScene('KantoCinnabarIslandPokemonLabExperimentRoom');
    window.__sw.game.registry.set('map', 'KantoCinnabarIslandPokemonLabEntrance');
    m.scene.start('KantoCinnabarIslandPokemonLabEntrance', { playerLocation: { x: 3, y: 5, charLayer: 'ground' } });
  });
  await waitForMap(page, 'KantoCinnabarIslandPokemonLabEntrance');
  await expect.poll(async () => (await storeState(page)).flags.fossil_ready).toBe(true);
  await page.evaluate(() => {
    const m = window.__sw.game.scene.getScene('KantoCinnabarIslandPokemonLabEntrance');
    window.__sw.game.registry.set('map', 'KantoCinnabarIslandPokemonLabExperimentRoom');
    m.scene.start('KantoCinnabarIslandPokemonLabExperimentRoom', { playerLocation: { x: 8, y: 6, charLayer: 'ground' } });
  });
  await waitForMap(page, 'KantoCinnabarIslandPokemonLabExperimentRoom');
  await talk(page, 'Scientist');
  expect((await storeState(page)).party[1]).toMatchObject({ species: 140, level: 5 });
  expect((await quest(page, 'fossil')).status).toBe('done');
  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { id: 'old_amber', qty: 1 }));
  await talk(page, 'Scientist'); // ready for the next one
  expect(await held(page, 'old_amber')).toBe(0);
  expect(errors).toEqual([]);
});

test('the Dojo gives one of its two, only after KOICHI', async ({ page, errors }) => {
  await start(page, 'SaffronCityDojo');
  await noNicknames(page);
  await talk(page, 'HitmonleeBall');
  expect((await storeState(page)).party).toHaveLength(1);
  await setFlags(page, { trainer_defeated_SaffronCityDojoKoichi: true });
  await talk(page, 'HitmonchanBall');
  expect((await storeState(page)).party[1]).toMatchObject({ species: 107, level: 25 });
  expect((await here(page)).filter(n => n.endsWith('Ball'))).toEqual(['SaffronCityDojoHitmonleeBall']);
  await talk(page, 'HitmonleeBall');
  expect((await storeState(page)).party).toHaveLength(2);
  await reenter(page, 'SaffronCityDojo');
  expect((await here(page)).filter(n => n.endsWith('Ball'))).toEqual(['SaffronCityDojoHitmonleeBall']);
  expect(errors).toEqual([]);
});

const swapAsked = page => expect.poll(async () => {
  if (/swap a party/.test((await texts(page)).at(-1) ?? '') && await page.evaluate(() => !!window.__sw.game.scene.getScene('OverworldUI')._activeChoicePrompt)) return true;
  await press(page, 'z');
  return false;
}, { timeout: 30_000, intervals: [300] }).toBe(true);

test('EEVEE swaps with one of a full party', async ({ page, errors }) => {
  await start(page, 'CeladonMansionRoofRoom', { party: fullParty(LEAD) });
  await noNicknames(page);
  const was = (await storeState(page)).party[1].species;
  await talkTo(page, 'EeveeBall');
  await swapAsked(page);
  await press(page, 'z');
  await pickMon(page, 1);
  await readAll(page);
  const { party, box } = await storeState(page);
  expect(party).toHaveLength(6);
  expect(party[1]).toMatchObject({ species: 133, level: 25 });
  expect(box[0].species).toBe(was);
  expect(errors).toEqual([]);
});

test('EEVEE goes to the PC when the party is full and keeps its six, and LAPRAS joins one that is not', async ({ page, errors }) => {
  await start(page, 'CeladonMansionRoofRoom', { party: fullParty(LEAD) });
  await noNicknames(page);
  await talkTo(page, 'EeveeBall');
  await swapAsked(page);
  await press(page, 'x');
  expect(await readAll(page)).toMatch(/EEVEE was sent to BOX 1/i);
  expect((await storeState(page)).box[0]).toMatchObject({ species: 133, level: 25 });
  await start(page, 'SilphCoF7');
  await noNicknames(page);
  await talk(page, 'LaprasGuy');
  expect((await storeState(page)).party[1]).toMatchObject({ species: 131, level: 25 });
  expect(errors).toEqual([]);
});

for (const side of ['below', 'above']) {
  test(`BILL is helped out of the teleporter and gives the S.S. TICKET, spoken to from ${side}`, async ({ page, errors }) => {
    test.setTimeout(120_000);
    await start(page, 'Route25SeaCottage');
    if (side === 'below') await talkTo(page, 'Clefairy');
    else {
      await teleport(page, 10, 5);
      await face(page, 'down');
      await clearEvents(page);
      await press(page, 'z');
    }
    await readAll(page);
    expect(await here(page)).not.toContain('Route25SeaCottageClefairy');
    expect(await quest(page, 'help_bill')).toMatchObject({ status: 'active', stage: 0 });
    await useTile(page, 4, 5);
    await readAll(page);
    expect((await storeState(page)).flags.helped_bill).toBe(true);
    const at = await page.evaluate(() => window.__sw.game.scene.getScene('KantoRoute25SeaCottage').gridEngine.getPosition('Route25SeaCottageBill'));
    expect(at).toEqual({ x: 7, y: 5 });
    await talk(page, 'CottageBill');
    expect(await held(page, 'ss_ticket')).toBe(1);
    expect((await quest(page, 'help_bill')).status).toBe('done');
    expect((await quest(page, 'ss_ticket')).status).toBe('active');
    await reenter(page, 'Route25SeaCottage');
    expect(await here(page)).toContain('Route25SeaCottageBill');
    expect(await talk(page, 'CottageBill')).toContain('PC');
    expect(errors).toEqual([]);
  });
}

test("the robbed house's owner starts the stolen TM's quest, and has moved on once it is back", async ({ page, errors }) => {
  await start(page, 'CeruleanCityHouse2');
  expect(await talk(page, 'Hiker')).toContain('miserable ROCKETS');
  expect((await quest(page, 'stolen_tm')).status).toBe('active');
  await setFlags(page, { got_tm28_from_rocket: true });
  expect((await quest(page, 'stolen_tm')).status).toBe('done');
  const first = await talk(page, 'Hiker');
  expect(first).toContain('you keep it');
  expect(first).toContain('DIGLETT');
  const again = await talk(page, 'Hiker');
  expect(again).not.toContain('you keep it');
  expect(again).toContain('DIGLETT');
  expect(errors).toEqual([]);
});

test('MR. FUJI goes home from the tower and gives the POKé FLUTE', async ({ page, errors }) => {
  await start(page, 'PokemonTowerF7');
  await talkTo(page, 'MrFuji');
  await expect.poll(async () => {
    await press(page, 'z');
    return page.evaluate(() => window.__sw.game.registry.get('map'));
  }, { timeout: 30_000 }).toBe('KantoLavenderTownVolunteerPokemonHouse');
  await waitForMap(page, 'KantoLavenderTownVolunteerPokemonHouse');
  await expect.poll(() => inputOn(page)).toBe(true);
  await talk(page, 'HouseMrFuji');
  expect(await held(page, 'poke_flute')).toBe(1);
  expect(errors).toEqual([]);
});

test('the Cerulean thief, beaten before, gives TM28 back and is gone', async ({ page, errors }) => {
  await start(page, 'CeruleanCity', { flags: { trainer_defeated_CeruleanCityGrunt: true } });
  await talk(page, 'CeruleanCityGrunt');
  expect(await held(page, 'tm28_dig')).toBe(1);
  expect((await here(page)).join()).not.toContain('CeruleanCityGrunt');
  expect(errors).toEqual([]);
});
