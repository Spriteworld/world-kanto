import fs from 'node:fs';
import path from 'node:path';

const { maps } = JSON.parse(fs.readFileSync(path.join(__dirname, 'maps/kanto.world'), 'utf8'));

// KantoWorld's (0, 0) is the top-left of all its maps. A map placed further left or up moves it, and every position in
// a save (the player's, the last town's, the heal location's) would then be somewhere else.
test('the outdoor world starts where saves expect it to', () => {
  expect([Math.min(...maps.map(m => m.x)) / 32, Math.min(...maps.map(m => m.y)) / 32]).toEqual([-81, -227]);
});
