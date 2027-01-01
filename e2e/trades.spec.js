import {
  test, expect, launch, press, texts, inputOn, storeState, talkTo, pickMon,
} from '@e2e/fixtures.js';

// The in-game trades (script `trade_pokemon`, TradeScene.js) and the people who change a name or moves
// (src/utilities/PokemonServices.js).

const lastText = async page => (await texts(page)).at(-1);
const party = page => page.evaluate(() => window.__sw.store.state.party.list.map(m => ({
  species: m.species, nickname: m.nickname, level: m.level, item: m.item, otName: m.otName, moves: m.moves.map(x => x.id),
})));

/** Wait for the text box to say `text` and its menu to open, then choose the item `down` places below the first. */
async function choose(page, text, down = 0) {
  await expect.poll(() => lastText(page)).toContain(text);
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
  for (let i = 0; i < down; i++) await press(page, 'ArrowDown');
  await press(page, 'z');
}
/** Wait for a text without a menu and read it away. */
async function read(page, text) {
  await expect.poll(() => lastText(page)).toContain(text);
  const closed = () => page.evaluate((t) => {
    const e = window.__swEvents;
    const at = e.findLastIndex(x => x.name === 'textbox-changedata' && x.arg.includes(t));
    return e.findIndex((x, i) => i > at && x.name === 'textbox-disable') > 0;
  }, text);
  await expect.poll(async () => {
    if (await closed()) return true;
    await press(page, 'z');
    await page.waitForTimeout(600); // a slow frame can close it late: a second press would answer the next text
    return closed();
  }, { timeout: 30_000, intervals: [100] }).toBe(true);
}

test('Route 2: an Abra for MIMIEN', async ({ page, errors }) => {
  test.setTimeout(180_000); // the trade is half a minute long
  await launch(page, 'scene:KantoRoute2House', { party: [{ species: 1, level: 5 }, { species: 63, level: 14 }] });
  await talkTo(page, 'GbaKid');
  await choose(page, "I'm looking for the");
  await pickMon(page);
  await read(page, "That's no {species:63}!");
  await expect.poll(() => inputOn(page)).toBe(true);

  await talkTo(page, 'GbaKid');
  await choose(page, "I'm looking for the");
  await pickMon(page, 1);
  const scene = () => page.evaluate(() => {
    const s = window.__sw.game.scene.getScene('TradeScene');
    return s?.sys.isActive() ? { state: s.state, frame: s.frame, text: s.textbox?._fullText, box: s.textbox?._bg.visible } : null;
  });
  const reach = f => expect.poll(async () => (await scene())?.frame ?? 0, { timeout: 30_000, intervals: [30] }).toBeGreaterThan(f);
  /** Run the trade on until something is on its screen, hold it there and photograph it. */
  const see = async (name, what) => {
    expect(await page.evaluate((src) => {
      const s = window.__sw.game.scene.getScene('TradeScene');
      const there = new Function('look', `return ${src}`);
      for (let i = 0; i < 2000 && s.state === 'playing' && !there(s.animation.look); i++) { s.frame++; s.stepFrame(); }
      s.state = 'held';
      s.draw();
      return !!there(s.animation.look);
    }, what), name).toBe(true);
    await page.waitForTimeout(150);
    await page.screenshot({ path: `test-results/trade-${name}.png` });
    await page.evaluate(() => { window.__sw.game.scene.getScene('TradeScene').state = 'playing'; });
  };
  await reach(100);
  expect((await scene()).box).toBe(true);
  await page.screenshot({ path: 'test-results/trade-bye.png' });
  await see('shut', 'look.white > 0.3 && look.particles.length > 8');
  await see('ball', 'look.ball && look.ball.y > 60');
  await see('zoom', 'look.gba && look.gba.zoom < 4');
  await see('gba', 'look.gba && look.gba.zoom === 1 && look.signal?.frame > 5');
  expect((await scene()).box).toBe(false); // nothing is said while they travel
  await see('light', 'look.glow && look.gba.scroll < 250');
  await see('crossing', 'look.mons.given.shown && look.mons.got.shown && look.mons.got.y > 40');
  await see('back', 'look.signal?.inbound && look.signal.frame > 5');
  await see('open', 'look.particles.length > 8 && look.mons.got.shown');
  await expect.poll(async () => (await scene())?.state, { timeout: 30_000 }).toBe('reveal');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'test-results/trade-done.png' });
  expect((await scene()).text).toBe('Take good care of MIMIEN!');
  await expect.poll(async () => {
    if (await scene()) await press(page, 'z');
    return scene();
  }, { timeout: 20_000, intervals: [500] }).toBe(null);
  await read(page, 'Hey, thanks!');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect((await party(page))[1]).toMatchObject({ species: 122, nickname: 'MIMIEN', level: 14, otName: 'REYLEY' });

  await talkTo(page, 'GbaKid');
  await read(page, "Isn't my old {species:122} great?");
  expect(errors).toEqual([]);
});

test('Lavender Town: the NAME RATER renames a Pokémon', async ({ page, errors }) => {
  await launch(page, 'scene:KantoLavenderTownHouse2', { party: [{ species: 1, level: 5 }] });
  await page.evaluate(() => {
    const { party: p, game: g } = window.__sw.store.state;
    Object.assign(p.list[0], { tid: g.trainerId & 0xffff, sid: g.secretId & 0xffff, otName: g.playerName });
  });
  await talkTo(page, 'Gentleman');
  await choose(page, 'I am the official NAME RATER!');
  await pickMon(page);
  await choose(page, 'That is a decent nickname!');
  await read(page, 'what shall the new');
  const naming = () => page.evaluate(() => window.__sw.game.scene.isActive('NamingScreen'));
  await expect.poll(naming).toBe(true);
  await page.waitForTimeout(500);
  await page.evaluate(() => window.__sw.game.scene.getScene('NamingScreen').startTyping());
  await page.keyboard.type('BULBY', { delay: 60 });
  await page.keyboard.press('Enter');
  await expect.poll(naming).toBe(false);
  await read(page, 'shall be known as');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect((await party(page))[0].nickname).toBe('BULBY');
  expect(errors).toEqual([]);
});

test('Fuchsia City: the MOVE DELETER makes a Pokémon forget a move', async ({ page, errors }) => {
  await launch(page, 'scene:KantoFuchsiaCityHouse3', { party: [{ species: 1, level: 20 }] });
  const before = (await party(page))[0].moves;
  await talkTo(page, 'BaldingMan');
  await choose(page, "I'm the MOVE DELETER.");
  await pickMon(page);
  await choose(page, 'Which move should be forgotten?', 1);
  await choose(page, 'That move should be forgotten?');
  await read(page, 'It worked to perfection!');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect((await party(page))[0].moves).toEqual(before.filter((_, i) => i !== 1));
  expect(errors).toEqual([]);
});

test('the MOVE MANIAC teaches a move for two TinyMushrooms', async ({ page, errors }) => {
  await launch(page, 'Test', { party: [{ species: 1, level: 20 }] });
  await page.evaluate(() => {
    const { store } = window.__sw;
    store.commit('bag/PICKUP', { name: 'tiny_mushroom', qty: 2 });
    store.state.party.list[0].moves.splice(0, 1); // a free slot, and a move to learn again
  });
  const before = (await party(page))[0].moves;
  await talkTo(page, 'moveManiac');
  await read(page, "I'm the POKéMON MOVE MANIAC.");
  await choose(page, 'You smell of MUSHROOMS!');
  await pickMon(page);
  await choose(page, 'Which move should I teach?');
  await read(page, 'wants to learn');
  await read(page, ' learned ');
  await read(page, 'TINYMUSHROOMS in exchange.');
  await read(page, 'I need a MUSHROOM or two.');
  await expect.poll(() => inputOn(page)).toBe(true);
  expect((await party(page))[0].moves).toHaveLength(before.length + 1);
  expect(JSON.stringify(await storeState(page, 'bag'))).not.toContain('tiny_mushroom');
  expect(errors).toEqual([]);
});

test('a Haunter that comes in a trade evolves into Gengar', async ({ page, errors }) => {
  await launch(page, 'scene:KantoPalletTown', { party: [{ species: 93, level: 30 }] });
  await page.evaluate(() => {
    const { game, store } = window.__sw;
    const got = store.state.party.list[0];
    window.__tradeOver = false;
    game.events.once('overworld-trade-complete', () => { window.__tradeOver = true; });
    game.events.emit('overworld-trade', { given: { ...got, species: 63, pid: 1 }, got, mapName: game.registry.get('map') });
  });
  await expect.poll(async () => {
    await page.keyboard.press('z');
    return page.evaluate(() => window.__tradeOver);
  }, { timeout: 90_000, intervals: [500] }).toBe(true);
  expect(await page.evaluate(() => window.__sw.store.state.party.list[0].species)).toBe(94);
  expect(errors).toEqual([]);
});
