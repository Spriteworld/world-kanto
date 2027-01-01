import { test, expect, launch, teleport, findObjects } from '@e2e/fixtures.js';

// Where Kanto's land meets the water: the caves' raised floors, and someone walking about on the beach.

test('Seafoam Islands and Cerulean Cave: nobody surfs off the raised floors', async ({ page, errors }) => {
  for (const [map, least] of [['KantoSeafoamIslandsBF4', 18], ['KantoSeafoamIslandsBF3', 13], ['KantoCeruleanCaveF1', 19]]) {
    await launch(page, `scene:${map}`);
    const shut = await page.evaluate((key) => {
      const scene = window.__sw.game.scene.getScene(key);
      const map = scene.config.tilemap;
      let n = 0;
      for (let y = 1; y < map.height; y++) {
        for (let x = 0; x < map.width; x++) {
          if (scene.isWaterTile(x, y - 1) && !scene.isWater(x, y) && !scene.hasNonWaterCollision(x, y)
            && scene.hasEdgeAgainst(x, y, 'down')) n++;
        }
      }
      return n;
    }, map);
    expect(shut, map).toBe(least);
  }
  expect(errors).toEqual([]);
});

test('Route 20: the camper on the beach turns to the sea and never walks into it', async ({ page, errors }) => {
  await launch(page, 'scene:KantoWorld');
  await page.evaluate(() => { window.__sw.game.config.debug.noEncounters = true; });
  const camper = (await findObjects(page, 'npc')).find(o => o.name === 'Route20Camper');
  await teleport(page, camper.x, camper.y + 1);
  const seen = await page.evaluate(async (id) => {
    const { game } = window.__sw;
    const scene = game.scene.getScene(game.registry.get('map'));
    const camper = [...scene.characters.values()].find(c => c.config.name === id || c.config.id === id || c.name === id);
    camper.config['move-rate'] = 50;
    const out = { tiles: [], wet: 0, turnedToSea: 0 };
    for (let i = 0; i < 250; i++) {
      await new Promise(r => setTimeout(r, 50));
      const { x, y } = camper.getPosition();
      if (!out.tiles.includes(x)) out.tiles.push(x);
      if (scene.isWater(x, y)) out.wet++;
      const to = camper.getPosInFacingDirection();
      if (!camper.isMoving() && scene.isWater(to.x, to.y)) out.turnedToSea++;
    }
    return out;
  }, camper.name);
  expect(seen.wet).toBe(0);
  expect(seen.tiles.length).toBeGreaterThan(1);
  expect(seen.turnedToSea).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});
