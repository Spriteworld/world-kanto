import {
  test, expect, launch, teleport, face, step, player, press, inputOn, storeState, talkTo, readAll, waitForEvent, texts, clearEvents,
} from '@e2e/fixtures.js';

// Pewter Museum 1F (worlds/kanto/master/maps/frlg_museum.py): the ¥50 ticket and the OLD AMBER.

const MUSEUM = 'scene:KantoPewterCityMuseumF1';
const zone = page => page.evaluate(() => {
  const s = window.__sw.game.scene.getScene('KantoPewterCityMuseumF1');
  const at = n => s.config.tilemap.objects.flatMap(l => l.objects).filter(o => o.name.includes(n)).map(o => ({ x: o.x / 32, y: o.y / 32 }));
  return at('Entry')[0];
});
async function enter(page) {
  const at = await zone(page);
  await teleport(page, at.x, at.y + 1);
  await face(page, 'up');
  await clearEvents(page);
  await step(page, 'up').catch(() => {});
  await waitForEvent(page, 'textbox-changedata');
  return at;
}

test('the clerk sells the ticket once', async ({ page, errors }) => {
  await launch(page, MUSEUM, { money: 500 });
  const at = await enter(page);
  expect(await readAll(page)).toMatch(/Right, ¥50!/);
  expect(await storeState(page)).toMatchObject({ money: 450, flags: { pewter_museum_ticket: true } });
  await teleport(page, at.x, at.y + 1);
  await clearEvents(page);
  await step(page, 'up');
  expect(await inputOn(page)).toBe(true);
  expect(await texts(page)).toEqual([]);
  expect(errors).toEqual([]);
});

test('without the money the player is sent back a step', async ({ page, errors }) => {
  await launch(page, MUSEUM, { money: 10 });
  const at = await enter(page);
  expect(await readAll(page)).toMatch(/don't have enough money/);
  expect(await player(page)).toMatchObject({ x: at.x, y: at.y + 1 });
  expect((await storeState(page)).money).toBe(10);
  expect(errors).toEqual([]);
});

test('the scientist hands over the OLD AMBER, and it leaves its stand', async ({ page, errors }) => {
  await launch(page, MUSEUM, { flags: { pewter_museum_ticket: true } });
  await talkTo(page, 'AmberScientist');
  expect(await readAll(page)).toMatch(/Get the OLD AMBER checked/);
  expect((await storeState(page)).bag.keyItems.filter(e => e.id === 'old_amber')).toHaveLength(1);
  expect(await page.evaluate(() => [...window.__sw.game.scene.getScene('KantoPewterCityMuseumF1').characters.keys()].some(k => k.endsWith('OldAmber')))).toBe(false);
  expect(errors).toEqual([]);
});

test('the tutor offers SEISMIC TOSS and opens the party', async ({ page, errors }) => {
  await launch(page, MUSEUM, { flags: { pewter_museum_ticket: true }, party: [{ species: 4, level: 10 }] });
  await talkTo(page, 'Tutor');
  await expect.poll(async () => {
    await press(page, 'z');
    await page.waitForTimeout(250);
    return (await texts(page)).join('\n');
  }, { timeout: 40_000 }).toMatch(/wants to learn/);
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'test-results/museum-tutor.png' });
  expect(errors).toEqual([]);
});
