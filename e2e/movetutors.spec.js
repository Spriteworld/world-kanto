import { test, expect, launch, enterAs, talkTo, readAll, player, teleport, press, waitIdle, toPartyPick, partyPickOpen } from '@e2e/fixtures.js';

const people = page => page.evaluate(() => {
  const { game } = window.__sw;
  return [...game.scene.getScene(game.registry.get('map')).characters.keys()];
});

test('Cerulean: the officer and the SLOWBRO are in the way until BILL has been helped', async ({ page, errors }) => {
  await launch(page, 'scene:KantoCeruleanCity');
  expect(await people(page)).toEqual(expect.arrayContaining(['CeruleanCityPolicemanBlocking', 'CeruleanCitySlowbroBlocking']));
  await teleport(page, 26, 30);
  await press(page, 'ArrowDown', 400);
  await waitIdle(page);
  expect(await player(page)).toMatchObject({ x: 26, y: 30 });
  expect(errors).toEqual([]);
});

test('Cerulean: both have moved aside once he has', async ({ page, errors }) => {
  await launch(page, 'scene:KantoPalletTown', { flags: { got_ss_ticket: true } });
  await enterAs(page, 'KantoCeruleanCity', null, 26, 28);
  const after = await people(page);
  expect(after).toEqual(expect.arrayContaining(['CeruleanCityPoliceman', 'CeruleanCitySlowbro']));
  expect(after.filter(n => n.endsWith('Blocking'))).toEqual([]);
  expect(errors).toEqual([]);
});

for (const [map, variant, tutor, species, move, friendship] of [
  ['KantoRoute4', null, 'Route4MegaPunchTutor', 25, 5, 70],
  ['KantoSeviiHouse', 'cape_brink_house', 'CapeBrinkTutor', 3, 338, 255],
]) {
  test(`${tutor} teaches move ${move}, once`, async ({ page, errors }) => {
    await launch(page, `scene:${map}`, { party: [{ species, level: 50, moves: [33], friendship }] });
    if (variant) await enterAs(page, map, variant, 4, 6);
    await talkTo(page, tutor);
    const known = async () => (await page.evaluate(() => window.__sw.store.state.party.list[0].moves.map(m => m.id ?? m.move ?? m)));
    await expect.poll(async () => { await press(page, 'z'); return known(); }, { timeout: 60_000, intervals: [250] }).toContain(move);
    await readAll(page);
    expect(await known()).toEqual([33, move]);
    expect(errors).toEqual([]);
  });
}

test('the tutor\'s party screen says who can learn it, and X backs out', async ({ page, errors }) => {
  await launch(page, 'scene:KantoRoute4', {
    party: [{ species: 25, level: 30, moves: [33] }, { species: 66, level: 30, moves: [5] }, { species: 129, level: 5 }],
  });
  await talkTo(page, 'Route4MegaPunchTutor');
  await toPartyPick(page);
  const notes = await page.evaluate(() => {
    const said = [];
    const walk = (o) => { if (o.text) said.push(o.text); (o.list ?? []).forEach(walk); };
    walk(window.__sw.game.scene.getScene('OverworldUI')._partyPick);
    return said.filter(t => /^(NOT ABLE|ABLE|LEARNED)!?$/.test(t));
  });
  expect(notes.map(t => t.replace('!', ''))).toEqual(['ABLE', 'LEARNED', 'NOT ABLE']);
  await page.screenshot({ path: 'test-results/tutor-party.png' });
  await press(page, 'x');
  await expect.poll(() => partyPickOpen(page)).toBe(false);
  await readAll(page);
  expect(errors).toEqual([]);
});
