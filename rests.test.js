import fs from 'fs';
import path from 'path';

// Where FireRed heals the party away from a Pokémon Center (master/maps/frlg_rests.py).
const scripts = file => JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname, 'maps', file), 'utf8')).layers
  .flatMap(l => l.objects ?? []).map(o => o.properties ?? []));

test.each(fs.readdirSync(path.join(__dirname, 'maps')).filter(f => /^(ssanne_f1_cabin|silph_co_floor9|pokemon_tower_floor5)\.json$/.test(f)))('%s heals the party', (file) => {
  expect(scripts(file)).toContain('heal_party');
});

test('all three places are there', () => {
  expect(fs.readdirSync(path.join(__dirname, 'maps')).filter(f => /^(ssanne_f1_cabin|silph_co_floor9|pokemon_tower_floor5)\.json$/.test(f))).toHaveLength(3);
});
