import {
  test, expect, launch, press, teleport, face, isFree, clearEvents, setFlags, findObjects, talkTo, readAll,
} from '@e2e/fixtures.js';

// The people who give the HMs (worlds/kanto/master/maps/frlg_hms.py), and the badge each HM move needs (src/utilities/hmUse.js).

const flag = (page, key) => page.evaluate(k => window.__sw.store.state.game.gameFlags[k], key);
const inBag = (page, id) => page.evaluate(i => JSON.stringify(window.__sw.store.state.bag).includes(`"${i}"`), id);

for (const [scene, npc, key, item, first, again] of [
  ['KantoSSAnneCaptainsOffice', 'Captain', 'has_cut', 'hm01_cut', 'Seasick', 'set sail soon'],
  ['KantoRoute16House', 'Woman1', 'has_fly', 'hm02_fly', 'secret retreat', 'HM02 is FLY'],
  ['KantoSafariZoneSecretHouse', 'WorkerM', 'has_surf', 'hm03_surf', 'the SECRET HOUSE', 'HM03 is SURF'],
]) {
  test(`${item}: given once, in ${scene}`, async ({ page, errors }) => {
    await launch(page, `scene:${scene}`);
    await talkTo(page, npc);
    expect(await readAll(page)).toContain(first);
    expect(await flag(page, key)).toBe(true);
    expect(await inBag(page, item)).toBe(true);
    await talkTo(page, npc);
    const said = await readAll(page);
    expect(said).toContain(again);
    expect(said).not.toContain(first);
  });
}

test('hm04_strength: the Warden wants his Gold Teeth first', async ({ page, errors }) => {
  await launch(page, 'scene:KantoFuchsiaCityWardensHouse');
  await talkTo(page, 'OldMan2');
  expect(await readAll(page)).toContain('Hif fuff');
  expect(await flag(page, 'has_strength')).toBe(false);

  await page.evaluate(() => window.__sw.store.commit('bag/PICKUP', { name: 'gold_teeth', qty: 1 }));
  await talkTo(page, 'OldMan2');
  const said = await readAll(page);
  expect(said).toContain('popped in his teeth');
  expect(said).toContain('Thanks, son!');
  expect(await flag(page, 'has_strength')).toBe(true);
  expect(await inBag(page, 'hm04_strength')).toBe(true);
  expect(await inBag(page, 'gold_teeth')).toBe(false);
});

test('CUT needs the CASCADEBADGE, then either the HM or a Pokémon that knows it', async ({ page, errors }) => {
  await launch(page, 'scene:KantoCeruleanCity', {
    flags: { has_cut: true, has_cascadebadge: false }, party: [{ species: 1, level: 20, moves: [{ id: 15, pp: 30, ppUps: 0 }] }],
  });
  const [tree] = await findObjects(page, 'cutTree');
  const by = [[0, 1, 'up'], [-1, 0, 'right'], [1, 0, 'left'], [0, -1, 'down']];
  for (const [dx, dy, dir] of by) {
    if (!await isFree(page, tree.x + dx, tree.y + dy)) continue;
    await teleport(page, tree.x + dx, tree.y + dy);
    await face(page, dir);
    break;
  }
  await clearEvents(page);
  await press(page, 'z');
  expect(await readAll(page)).toContain('You need the CUT ability');
  expect(await isFree(page, tree.x, tree.y)).toBe(false);

  await setFlags(page, { has_cut: false, has_cascadebadge: true });
  await clearEvents(page);
  await press(page, 'z');
  expect(await readAll(page)).toContain('This tree can be CUT.');
  await expect.poll(() => isFree(page, tree.x, tree.y)).toBe(true);
});
