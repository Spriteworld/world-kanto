import fs from 'fs';
import path from 'path';

// Everyone on the maps has their overworld sheet, and every trainer their battle art (frlg_people.py puts them there).
const BASE = path.resolve(path.dirname(require.resolve('@Worlds/_base/tileset/objecttypes.json')), '../characters');
const KANTO = path.join(__dirname, 'characters');
const pngs = dir => fs.readdirSync(dir).filter(f => f.endsWith('.png')).map(f => f.slice(0, -4));
const SHEETS = new Set([...pngs(`${BASE}/sprites`), ...pngs(`${KANTO}/sprites`)]);
const ART = new Set(pngs(`${BASE}/trainer`));

const props = o => Object.fromEntries((o.properties ?? []).map(q => [q.name, q.value]));
const people = fs.readdirSync(path.join(__dirname, 'maps')).filter(f => f.endsWith('.json')).flatMap((file) => {
  const { layers = [] } = JSON.parse(fs.readFileSync(path.join(__dirname, 'maps', file), 'utf8'));
  return layers.flatMap(l => l.objects ?? []).filter(o => props(o)['overworld-texture']).map(o => ({ file, name: o.name, type: o.type, ...props(o) }));
});
const trainers = people.filter(p => p.type === 'trainer');
const art = p => p['battle-texture'] || p['overworld-texture'];

test('everyone has an overworld sheet', () => {
  expect(people.length).toBeGreaterThan(600);
  expect(people.filter(p => !SHEETS.has(p['overworld-texture'])).map(p => `${p.name}: ${p['overworld-texture']}`)).toEqual([]);
});

test('every trainer has battle art', () => {
  expect(trainers.length).toBeGreaterThan(300);
  expect(trainers.filter(p => !ART.has(art(p))).map(p => `${p.name}: ${art(p)}`)).toEqual([]);
});

test("KOGA's pupils in Fuchsia Gym are disguised as him; nobody else is disguised", () => {
  expect(trainers.filter(p => p.disguise).map(p => `${p.name}: ${p.disguise}`).sort()).toEqual([
    'FushsiaGymJuggler1', 'FushsiaGymJuggler2', 'FushsiaGymJuggler3', 'FushsiaGymJuggler4', 'FushsiaGymPhil', 'FushsiaGymTamer',
  ].map(n => `${n}: koga`));
  expect(SHEETS.has('koga')).toBe(true);
});

test('nobody on the maps of Kanto is one of Emerald\'s', () => {
  const hoenn = /_emerald$|^(drake|glacia|phoebe|sidney)$/;
  expect(people.filter(p => hoenn.test(p['overworld-texture']) || hoenn.test(art(p))).map(p => p.name)).toEqual([]);
});

test.each([
  ['Lorelei', 'lorelei', 'lorelei'], ['Bruno', 'bruno', 'bruno'], ['Agatha', 'agatha', 'agatha'], ['Lance', 'lance', 'lance'],
  ['Route14Benny', 'rocker', 'bird_keeper'], ['Route17Isaiah', 'biker', 'cue_ball'], ['VictoryRoadF2Nelson', 'rocker', 'juggler'],
])('%s is %s in the overworld and %s in battle', (name, sheet, picture) => {
  const who = trainers.find(p => p.name.endsWith(name));
  expect([who['overworld-texture'], art(who)]).toEqual([sheet, picture]);
});
