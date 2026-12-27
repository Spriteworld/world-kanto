import fs from 'fs';
import path from 'path';
import gameDef from './gameDef.js';

// gymAceLevels is written by hand; the leaders' teams are in the gyms' maps.
const LEADERS = {
  has_boulderbadge: ['pewter_gym', 'Brock'],
  has_cascadebadge: ['cerulean_gym', 'Misty'],
  has_thunderbadge: ['vermilion_gym', 'Surge'],
  has_rainbowbadge: ['celadon_gym', 'Erika'],
  has_soulbadge:    ['fushsia_gym', 'Koga'],
  has_marshbadge:   ['saffron_gym', 'Sabrina'],
  has_volcanobadge: ['cinnabar_gym', 'Blaine'],
  has_earthbadge:   ['viridian_gym', 'Giovanni'],
};

test.each(gameDef.badgeFlags)('gymAceLevels %s is the leader\'s highest level', (flag) => {
  const [file, name] = LEADERS[flag];
  const map = JSON.parse(fs.readFileSync(path.join(__dirname, 'maps', `${file}.json`), 'utf8'));
  const leader = map.layers.flatMap(l => l.objects ?? []).find(o => o.type === 'trainer' && o.name.includes(name));
  const levels = [...JSON.stringify(leader.properties).matchAll(/level\D{1,6}(\d+)/g)].map(m => Number(m[1]));
  expect(Math.max(...levels)).toBe(gameDef.gymAceLevels[flag]);
});
