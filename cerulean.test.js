import fs from 'fs';
import path from 'path';
import { checkOnlyIf } from '@Utilities/tiles.js';

// Until Bill has given the S.S. TICKET, an officer stands at the robbed house and a SLOWBRO on the way south.
const map = JSON.parse(fs.readFileSync(path.join(__dirname, 'maps/cerulean_city.json'), 'utf8'));
const objects = map.layers.flatMap(l => l.objects ?? []);
const prop = (o, name) => o.properties?.find(p => p.name === name)?.value;
const there = (flags) => objects.filter(o => /Policeman|Slowbro|CityLass/.test(o.name) && checkOnlyIf(prop(o, 'only_if'), flags))
  .map(o => `${o.name} ${o.x / 32},${o.y / 32}`).sort();

test('the ways past are blocked before Bill, and open after', () => {
  const blocked = ['CeruleanCityLassBlocking 27,31', 'CeruleanCityPolicemanBlocking 30,12', 'CeruleanCitySlowbroBlocking 26,31'];
  const open = ['CeruleanCityLass 33,29', 'CeruleanCityPoliceman 31,12', 'CeruleanCitySlowbro 32,29'];
  expect(there({})).toEqual(blocked);
  expect(there({ got_ss_ticket: true })).toEqual(open);
});

test('a save already past Cerulean is not shut in', () => {
  for (const flag of ['got_tm28_from_rocket', 'visited_vermilion', 'visited_lavender', 'visited_saffron']) {
    expect(there({ [flag]: true })).toContain('CeruleanCityPoliceman 31,12');
  }
});
