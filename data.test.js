import { GAME_RULES, getDefValue, rulePath } from '@Objects/menus/gameRules.js';
import { PLACES } from '@Data/followerPlaces.js';
import { HM_MOVES } from '@Utilities/hmUse.js';
import { WEATHER_LOOK } from '@Utilities/townMapWeather.js';
import people from './fame_checker.json';
import icons from './fame_checker/icons.json';
import kantoPlaces from './followerPlaces.js';
import kanto from './gameDef.js';
import KantoMap from './master/maps/kanto.json';
import islands from './townmap/islands.json';
import townMap from './townmap/kanto.json';

test('the definition says what each rule is, but for the catch rate that follows the games', () => {
  expect(GAME_RULES.filter(r => getDefValue(kanto, rulePath(r)) == null).map(r => r.key)).toEqual(['minCatchRate']);
});

test("Kanto's badges, in FLAG_BADGE01_GET + fieldMove order", () => {
  const order = ['flash', 'cut', 'fly', 'strength', 'surf', 'rock_smash', 'waterfall'];
  expect(order.map(hm => kanto.hmBadges[hm])).toEqual(kanto.badgeFlags.slice(0, 7));
  expect(Object.keys(kanto.hmBadges).sort()).toEqual(Object.keys(HM_MOVES).sort());
});

test('the weather schedule only names places on the map, each in one area', () => {
  const places = kanto.weatherSchedule.areas.flatMap(a => a.places);
  const names = KantoMap.layers.find(l => l.name === 'maps').objects.map(o => o.name);
  expect(places.filter(p => !names.includes(p))).toEqual([]);
  expect(new Set(places).size).toBe(places.length);
});

test('every place and weather of Kanto\'s schedule can be drawn', () => {
  const zones = [...townMap.zones, ...islands.zones].filter(z => z.squares?.length).map(z => z.name);
  for (const { places, types: list } of kanto.weatherSchedule.areas) {
    expect(zones).toEqual(expect.arrayContaining(places));
    for (const type of list) expect(WEATHER_LOOK).toHaveProperty(type);
  }
});

test('Kanto names places there are', () => {
  expect(Object.keys(kantoPlaces.places).filter(p => !PLACES.includes(p))).toEqual([]);
});

describe("Kanto's people", () => {
  test('every fact and person can be learnt, and each fact has an icon', () => {
    for (const { met, metWon, facts, id } of people) {
      if (id !== 'oak') expect([...met, ...metWon].length).toBeGreaterThan(0);
      expect(facts).toHaveLength(6);
      for (const { heard, won, npc } of facts) {
        expect([...heard, ...won].length).toBeGreaterThan(0);
        expect(icons).toContain(npc);
      }
    }
  });
});
