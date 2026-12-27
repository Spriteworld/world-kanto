/**
 * Kanto's roaming Pokémon (pokefirered src/roamer.c): the legendary beast strong against the player's starter's
 * weakness. FRLG lets it loose at One Island after the Champion is beaten; with no Sevii Islands here, the Champion
 * is enough. `locations` is sRoamerLocations: each route, and where the beast can go from there.
 */
const NEXT = {
  1: [2, 21, 22], 2: [1, 3, 22], 3: [2, 4], 4: [3, 5, 9, 24], 5: [4, 6, 7, 8, 9, 24], 6: [5, 7, 8, 11], 7: [5, 6, 8, 16],
  8: [5, 6, 7, 10, 12], 9: [4, 5, 10, 24], 10: [8, 9, 12], 11: [6, 12], 12: [10, 11, 13], 13: [12, 14], 14: [13, 15],
  15: [14, 18, 19], 16: [7, 17], 17: [16, 18], 18: [15, 17, 19], 19: [15, 18, 20], 20: [19, 21], 21: [1, 20],
  22: [1, 2, 23], 23: [22, 2], 24: [4, 5, 9], 25: [24, 9],
};
const route = n => `KantoRoute${n}`;

export default [{
  id: 'kanto_beast',
  startFlag: 'defeated_rival_champion',
  level: 50,
  scenePrefix: 'Kanto',
  // The rival takes the starter that beats the player's, so theirs tells which the player has.
  species: flags => (flags.rival_has_charmander ? 'entei' : flags.rival_has_squirtle ? 'suicune' : 'raikou'),
  locations: Object.fromEntries(Object.entries(NEXT).map(([n, to]) => [route(n), to.map(route)])),
}];
