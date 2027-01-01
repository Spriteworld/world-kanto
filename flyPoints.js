/**
 * Where Fly can land in Kanto (pokefirered's sMapFlyDestinations): the tile below each Pokémon Center's door, and home's
 * in Pallet Town. Registered with the Town Map (index.js); docs in character/docs/worlds.md.
 *
 * - `flag`: the point can be chosen once this is set.
 * - `zone`: the location (master `maps` layer, KantoWorld) whose first visit sets it. Without one the Pokémon Center's own
 *   map script does, as in the games for Routes 4 and 10.
 * - `map`, `x`, `y`: the landing tile, on the merged outdoor map (the master cell, 11 rows up: KantoWorld.masterTile).
 * - `route`: one of our own, offered only under the Fly to Routes rule (src/utilities/flyToRoutes.js).
 * - `label`: its name on the Town Map, when the landing tile lies in a neighbour's zone.
 * - `from`: a place off the main map (the ISLANDS page's): the locations it can be flown to from. Fly Anywhere
 *   (src/utilities/flyAnywhere.js) offers it from everywhere.
 */
const MAP = 'KantoWorld';

// The Sevii Islands' groups, one region map each in the games (pokefirered's sSeviiMapsecs): Fly stays in its own.
const ISLES_123 = ['OneIsland', 'KindleRoad', 'TreasureBeach', 'MtEmber', 'TwoIsland', 'CapeBrink', 'ThreeIsland', 'ThreeIslandPort', 'BondBridge'];
const ISLES_45 = ['FourIsland', 'FiveIsland', 'WaterLabyrinth', 'FiveIsleMeadow', 'MemorialPillar', 'ResortGorgeous', 'NavelRock'];
const ISLES_67 = ['SixIsland', 'WaterPath', 'GreenPath', 'RuinValley', 'OutcastIsland', 'SevenIsland', 'TrainerTower', 'CanyonEntrance', 'SevaultCanyon', 'TanobyRuins', 'BirthIsland'];

export default [
  { flag: 'visited_pallet',      zone: 'PalletTown',             map: MAP, x: 86,  y: 274 },
  { flag: 'visited_viridian',    zone: 'ViridianCity',           map: MAP, x: 94,  y: 213 },
  { flag: 'visited_pewter',      zone: 'PewterCity',             map: MAP, x: 85,  y: 92 },
  { flag: 'visited_mtmoon',      label: 'Route 4',        map: MAP, x: 188, y: 62 },
  { flag: 'visited_cerulean',    zone: 'CeruleanCity',           map: MAP, x: 306, y: 66 },
  { flag: 'visited_rock_tunnel',                                 map: MAP, x: 417, y: 77 },
  { flag: 'visited_vermilion',   zone: 'VermilionCity',          map: MAP, x: 299, y: 213 },
  { flag: 'visited_lavender',    zone: 'LavenderTown',           map: MAP, x: 410, y: 142 },
  { flag: 'visited_celadon',     zone: 'CeladonCity',            map: MAP, x: 248, y: 138 },
  { flag: 'visited_fuchsia',     zone: 'FuchsiaCity',            map: MAP, x: 237, y: 338 },
  { flag: 'visited_saffron',     zone: 'SaffronCity',            map: MAP, x: 298, y: 158 },
  { flag: 'visited_cinnabar',    zone: 'CinnabarIsland',         map: MAP, x: 94,  y: 398 },
  { flag: 'visited_indigo',      zone: 'IndigoPlateau_Exterior', map: MAP, x: 31,  y: 23 },

  { from: ISLES_123, flag: 'visited_one_island',   zone: 'OneIsland',   map: MAP, x: 494, y: 138 },
  { from: ISLES_123, flag: 'visited_two_island',   zone: 'TwoIsland',   map: MAP, x: 809, y: 284 },
  { from: ISLES_123, flag: 'visited_three_island', zone: 'ThreeIsland', map: MAP, x: 690, y: 244 },
  { from: ISLES_45,  flag: 'visited_four_island',  zone: 'FourIsland',  map: MAP, x: 806, y: 341 },
  { from: ISLES_45,  flag: 'visited_five_island',  zone: 'FiveIsland',  map: MAP, x: 646, y: 347 },
  { from: ISLES_67,  flag: 'visited_six_island',   zone: 'SixIsland',   map: MAP, x: 847, y: 144 },
  { from: ISLES_67,  flag: 'visited_seven_island', zone: 'SevenIsland', map: MAP, x: 640, y: 56 },

  // Routes. Each lands on open ground out of the trainers' sight, at the end a player gets to first: never past a badge
  // guard (23), a cave (10, 20) or a tree to CUT (9) that they may not have got by. Not Cycling Road (17): nobody can be
  // on it without a bike, and flying puts the bike away.
  { route: true, flag: 'visited_route1',  zone: 'Route1',  map: MAP, x: 92,  y: 259 },
  { route: true, flag: 'visited_route2',  zone: 'Route2',  map: MAP, x: 90,  y: 183 },
  { route: true, flag: 'visited_route3',  zone: 'Route3',  map: MAP, x: 119, y: 86 },
  { route: true, flag: 'visited_route4',  zone: 'Route4',  map: MAP, x: 281, y: 67 },
  { route: true, flag: 'visited_route5',  zone: 'Route5',  map: MAP, x: 306, y: 115 },
  { route: true, flag: 'visited_route6',  zone: 'Route6',  map: MAP, x: 302, y: 194 },
  { route: true, flag: 'visited_route7',  zone: 'Route7',  map: MAP, x: 258, y: 139 },
  { route: true, flag: 'visited_route8',  zone: 'Route8',  map: MAP, x: 401, y: 146 },
  { route: true, flag: 'visited_route9',  zone: 'Route9',  map: MAP, x: 332, y: 64 },
  { route: true, flag: 'visited_route10', zone: 'Route10', map: MAP, x: 420, y: 78 },
  { route: true, flag: 'visited_route11', zone: 'Route11', map: MAP, x: 334, y: 225 },
  { route: true, flag: 'visited_route12', zone: 'Route12', map: MAP, x: 418, y: 167 },
  { route: true, flag: 'visited_route13', zone: 'Route13', map: MAP, x: 419, y: 278 },
  { route: true, flag: 'visited_route14', zone: 'Route14', map: MAP, x: 347, y: 287 },
  { route: true, flag: 'visited_route15', zone: 'Route15', map: MAP, x: 262, y: 327 },
  { route: true, flag: 'visited_route16', zone: 'Route16', map: MAP, x: 197, y: 149 },
  { route: true, flag: 'visited_route18', zone: 'Route18', map: MAP, x: 209, y: 325 },
  { route: true, flag: 'visited_route19', zone: 'Route19', map: MAP, x: 235, y: 348 },
  { route: true, flag: 'visited_route20', zone: 'Route20', map: MAP, x: 176, y: 391 },
  { route: true, flag: 'visited_route21', zone: 'Route21', map: MAP, x: 94,  y: 289 },
  { route: true, flag: 'visited_route22', zone: 'Route22', map: MAP, x: 71,  y: 204 },
  { route: true, flag: 'visited_route23', zone: 'Route23', map: MAP, x: 29,  y: 185 },
  { route: true, flag: 'visited_route24', zone: 'Route24', map: MAP, x: 306, y: 42 },
  { route: true, flag: 'visited_route25', zone: 'Route25', map: MAP, x: 328, y: 11 },
];
