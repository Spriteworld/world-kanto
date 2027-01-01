import { GAMES } from '@spriteworld/data';
import base from '@Data/gameDefs/base.js';
import pokedex from './pokedex.js';

/**
 * Kanto: what the region is. Its rules are the ones every world starts from (character's src/data/gameDefs/base.js, where
 * each is explained), and presets.js makes its presets of it. Of the rules that can ask for an item, an aide in Oak's lab
 * gives the DexNav once the player has the Pokédex, the Sky Chart lies on Cinnabar Island's south shore, and the hiker in
 * Fuchsia City gives the Jump Boots. The night's Pokémon (`timeEncounters`) are Crystal's (master/maps/crystal_night.py).
 */
export default {
  ...base,

  id:               'kanto',
  name:             'Kanto',

  /**
   * Pokémon-data game identifier. Drives movedex, pokedex, and move pool
   * selection throughout the game. Must be one of the `GAMES` constants
   * exported by `@spriteworld/data`.
   */
  game:             GAMES.POKEMON_FIRE_RED,

  /**
   * The world's dex (worlds/kanto/pokedex.js): which species exist, the Pokédex order, and the world's
   * changes to species data, evolutions and level-up learnsets over the data package. See docs/gameDef.md#dex.
   */
  dex:              pokedex,

  /** Overworld scene key launched when no saved game is present. */
  overworldScene:   'KantoWorld',

  /** Scene key + tile for a brand-new save (new-game wizard). */
  startScene: 'KantoHeroHouseF2',
  startTile:  { x: 2, y: 6, charLayer: 'ground' },

  /** What plays before a new game's first map, unless Skip Intro is on (scenes/KantoIntro.js). */
  introScene: 'KantoIntro',

  /** Where a white-out sends the player before they have a heal location: home, in front of Mom (FRLG). */
  defaultHealLocation: {
    map: 'KantoHeroHouseF1', x: 8, y: 6, charLayer: 'ground',
    // Where Teleport lands: below the front door.
    outdoor: { map: 'KantoWorld', x: 86, y: 274, charLayer: 'ground' },
  },

  /**
   * Wild encounter species pool.
   *   'gen_1'    → nat_dex_id 1–151
   *   'gen_2'    → nat_dex_id 152–251
   *   'gen_3'    → nat_dex_id 252–386
   *   [min, max] → inclusive id range
   *   number[]   → explicit nat_dex_id list
   */
  availablePokemon: 'gen_1',

  /**
   * The weather that comes and goes under 'changing'. For `hours` at a time, each area has a `chances` (%) of its usual
   * weather, of its heavy ones (heavy rain, heavy snow, fog, strong wind) and of its rare ones (harsh sunlight, by day
   * only, and thunderstorms), in all of its places (names in kanto.json's `maps` layer) at once.
   */
  weatherSchedule: {
    hours: 2,
    chances: { usual: 20, heavy: 2, rare: 0.5 },
    areas: [
      { places: ['PalletTown', 'Route1', 'ViridianCity', 'Route22'], types: ['light_rain', 'falling_petals', 'windy', 'heavy_rain', 'harsh_sunlight'] },
      { places: ['Route2', 'PewterCity'], types: ['light_rain', 'light_fog', 'falling_leaves', 'fog', 'thunderstorm'] },
      { places: ['Route3', 'Route4'], types: ['sandstorm', 'windy', 'fog', 'heavy_wind', 'harsh_sunlight'] },
      { places: ['CeruleanCity', 'Route24', 'Route25'], types: ['light_rain', 'light_fog', 'falling_petals', 'heavy_rain', 'fog', 'harsh_sunlight'] },
      { places: ['Route9', 'Route10'], types: ['snow', 'sandstorm', 'heavy_snow', 'heavy_rain', 'thunderstorm'] },
      { places: ['Route5', 'SaffronCity', 'Route6'], types: ['light_rain', 'falling_petals', 'heavy_rain', 'thunderstorm'] },
      { places: ['VermilionCity', 'Route11'], types: ['light_rain', 'windy', 'heavy_rain', 'harsh_sunlight'] },
      { places: ['Route7', 'CeladonCity', 'Route16'], types: ['light_rain', 'falling_leaves', 'falling_petals', 'heavy_rain', 'harsh_sunlight'] },
      { places: ['Route8', 'LavenderTown'], types: ['light_rain', 'light_fog', 'fog', 'thunderstorm'] },
      { places: ['Route12', 'Route13', 'Route14', 'Route15'], types: ['light_rain', 'light_fog', 'windy', 'fog', 'heavy_rain', 'thunderstorm'] },
      { places: ['Route17', 'Route18', 'FuchsiaCity'], types: ['light_rain', 'windy', 'falling_leaves', 'heavy_rain', 'heavy_wind', 'harsh_sunlight'] },
      { places: ['Route19', 'Route20', 'Route21'], types: ['light_rain', 'windy', 'heavy_rain', 'heavy_wind', 'harsh_sunlight', 'thunderstorm'] },
      { places: ['CinnabarIsland'], types: ['volcanic_ash', 'harsh_sunlight'] },
      { places: ['Route23', 'IndigoPlateau_Exterior'], types: ['snow', 'sandstorm', 'windy', 'heavy_snow', 'heavy_wind', 'harsh_sunlight'] },
      // The Sevii Islands: each has weather of its own, its routes with it.
      { places: ['OneIsland', 'KindleRoad', 'TreasureBeach', 'MtEmber'], types: ['volcanic_ash', 'light_rain', 'windy', 'heavy_rain', 'harsh_sunlight'] },
      { places: ['TwoIsland', 'CapeBrink'], types: ['light_rain', 'falling_petals', 'windy', 'heavy_rain', 'harsh_sunlight'] },
      { places: ['ThreeIsland', 'ThreeIslandPort', 'BondBridge'], types: ['light_rain', 'falling_leaves', 'light_fog', 'fog', 'thunderstorm'] },
      { places: ['FourIsland'], types: ['snow', 'light_rain', 'light_fog', 'heavy_snow', 'thunderstorm'] },
      { places: ['FiveIsland', 'FiveIsleMeadow', 'MemorialPillar', 'WaterLabyrinth', 'ResortGorgeous'], types: ['light_rain', 'falling_petals', 'windy', 'heavy_wind', 'harsh_sunlight'] },
      { places: ['SixIsland', 'WaterPath', 'GreenPath', 'OutcastIsland', 'RuinValley'], types: ['light_rain', 'light_fog', 'falling_leaves', 'fog', 'heavy_rain', 'thunderstorm'] },
      { places: ['SevenIsland', 'TrainerTower', 'CanyonEntrance', 'SevaultCanyon', 'TanobyRuins'], types: ['sandstorm', 'windy', 'light_rain', 'heavy_wind', 'harsh_sunlight'] },
      { places: ['NavelRock'], types: ['windy', 'light_fog', 'heavy_wind', 'thunderstorm'] },
      { places: ['BirthIsland'], types: ['light_fog', 'windy', 'fog', 'harsh_sunlight'] },
    ],
  },

  /**
   * Starter Pokémon offered to the player (e.g. in Oak's lab).
   * Each entry is a nat_dex_id. Index 1/2/3 maps to pokeball1/2/3.
   * Use the `give_starter` script command with `index` 1, 2, or 3 to award the
   * corresponding Pokémon.
   */
  starterMon:       [1, 7, 4],

  /**
   * The game flags for the gym badges, in the order the region hands them out (badge 1 first). Battles get the
   * owned ones as badge numbers 1–8 (`player.badges`: badge stat boosts, the blackout money table).
   */
  badgeFlags: [
    'has_boulderbadge', 'has_cascadebadge', 'has_thunderbadge', 'has_rainbowbadge',
    'has_soulbadge', 'has_marshbadge', 'has_volcanobadge', 'has_earthbadge',
  ],

  /** The level of each gym leader's strongest Pokémon (their team in the gym's map), by the badge won: `playerLevelCap`. */
  gymAceLevels: {
    has_boulderbadge: 14,
    has_cascadebadge: 21,
    has_thunderbadge: 24,
    has_rainbowbadge: 29,
    has_soulbadge:    43,
    has_marshbadge:   43,
    has_volcanobadge: 47,
    has_earthbadge:   50,
  },

  /** The badge that lets each HM move be used outside battle (pokefirered: FLAG_BADGE01_GET + the field move). */
  hmBadges: {
    flash:      'has_boulderbadge',
    cut:        'has_cascadebadge',
    fly:        'has_thunderbadge',
    strength:   'has_rainbowbadge',
    surf:       'has_soulbadge',
    rock_smash: 'has_marshbadge',
    waterfall:  'has_volcanobadge',
    dive:       'has_volcanobadge', // the seventh, as in Emerald
  },

  /** How the trainer card draws each badge (keyed by its badgeFlags flag): a shape (src/objects/menus/badgeShapes.js) and colour. */
  badges: {
    has_boulderbadge: { name: 'BOULDERBADGE', shape: 'octagon', color: 0x9ca3ab },
    has_cascadebadge: { name: 'CASCADEBADGE', shape: 'drop',    color: 0x4a9ff0 },
    has_thunderbadge: { name: 'THUNDERBADGE', shape: 'star',    color: 0xf0a030 },
    has_rainbowbadge: { name: 'RAINBOWBADGE', shape: 'flower',  color: 0x58c070 },
    has_soulbadge:    { name: 'SOULBADGE',    shape: 'heart',   color: 0xe060a8 },
    has_marshbadge:   { name: 'MARSHBADGE',   shape: 'circle',  color: 0xe8c040 },
    has_volcanobadge: { name: 'VOLCANOBADGE', shape: 'flame',   color: 0xe04830 },
    has_earthbadge:   { name: 'EARTHBADGE',   shape: 'leaf',    color: 0x40a848 },
  },

  /** The badges as the trainer card shows them: a sheet of 16x16 pictures, in `badgeFlags` order. */
  badgeArt: 'ui/trainer_card/badges.png',

  /**
   * Kanto's own rules (roadblocks.js lists them, with their values): what is in the way, where, and how many badges
   * the guards ask for. One that isn't here is as in the game: `{ route9: 'smash', viridianGym: 5 }`.
   */
  roadblocks: {},

  /**
   * Player characters offered in Options → Character, keyed by sprite texture
   * key, in cycle order. `label` is the menu text; `gender` ('male' | 'female')
   * feeds the derived `player_gender` script flag used for gendered dialogue
   * (e.g. `if_flag player_gender == female`). Unlisted sprites count as 'male'.
   */
  playerSprites: {
    red:     { label: 'Male (Red)',     gender: 'male'   },
    leaf:    { label: 'Female (Leaf)',  gender: 'female' },
    brendan: { label: 'Male (Brendan)', gender: 'male'   },
    may:     { label: 'Female (May)',   gender: 'female' },
  },
};
