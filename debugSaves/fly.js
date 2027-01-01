/**
 * Debug save for testing Fly: CONTINUE → DEBUG SAVE on the title screen, or open the game with `?debugSave=fly` (docs/worlds.md "Debug saves").
 *
 * About half of Kanto is visited, up to Vermilion City. Change any `true` / `false` below and reload. Flags left out
 * keep a new game's value (src/data/gameFlags.js, worlds/kanto/flags.js).
 */
export default {
  gameDef: 'kanto',

  // Rules that differ from the gameDef's (docs/gameDef.md). flyToRoutes: 'always', 'off' or 'item' (the SKY CHART is in the bag).
  rules: { flyToRoutes: 'always' },

  // Options and debug settings (src/data/debug.js) while it is played. The title screen puts yours back.
  options: { bgmVolume: 0 },
  debug:   { clickToMove: true },

  // Outside Vermilion City's Pokémon Center.
  map:  'KantoWorld',
  tile: { x: 299, y: 213, charLayer: 'ground' },

  // Anything else of the game store (src/store/modules/game.js).
  game: { playerName: 'Red', rivalName: 'Blue', money: 20000 },

  flags: {
    // Where Fly can land (worlds/kanto/flyPoints.js). Walking into a place sets its flag too.
    visited_pallet:      true,
    visited_viridian:    true,
    visited_pewter:      true,
    visited_mtmoon:      true,  // Route 4's Pokémon Center
    visited_cerulean:    true,
    visited_vermilion:   true,
    visited_rock_tunnel: false, // Route 10's Pokémon Center
    visited_lavender:    false,
    visited_celadon:     false,
    visited_saffron:     false,
    visited_fuchsia:     false,
    visited_cinnabar:    false,
    visited_indigo:      false,
    visited_one_island:  false,
    visited_two_island:  false,
    visited_three_island:false,
    visited_four_island: false,
    visited_five_island: false,
    visited_six_island:  false,
    visited_seven_island:false,

    // Routes, offered while `flyToRoutes` above allows it.
    visited_route1:      true,
    visited_route2:      true,
    visited_route3:      true,
    visited_route4:      true,
    visited_route5:      true,
    visited_route6:      true,
    visited_route7:      false,
    visited_route8:      false,
    visited_route9:      true,
    visited_route10:     false,
    visited_route11:     true,
    visited_route12:     false,
    visited_route13:     false,
    visited_route14:     false,
    visited_route15:     false,
    visited_route16:     false,
    visited_route18:     false,
    visited_route19:     false,
    visited_route20:     false,
    visited_route21:     false,
    visited_route22:     true,
    visited_route23:     false,
    visited_route24:     true,
    visited_route25:     true,

    // Badges. Fly needs the THUNDERBADGE.
    has_boulderbadge: true,
    has_cascadebadge: true,
    has_thunderbadge: true,
    has_rainbowbadge: false,
    has_soulbadge:    false,
    has_marshbadge:   false,
    has_volcanobadge: false,
    has_earthbadge:   false,

    // HMs received. With has_fly, HM02 also works straight from the bag.
    has_fly: true,
    has_cut: true,
    got_sky_chart: true,

    // The story so far.
    has_pokemon:                   true,
    has_pokedex:                   true,
    has_running_shoes:             true,  // hold B to run
    got_oaks_parcel:               true,
    seen_battle_tutorial:          true,
    rival_has_squirtle:            true,
    defeated_rival_route22_early:  true,
    defeated_rival_cerulean:       true,
    defeated_rival_ss_anne:        true,
    got_fossil_from_mt_moon:       true,
    got_helix_fossil:              true,
    got_ss_ticket:                 true,
  },

  // `moves` replaces the level-up moves. Farfetch'd can be taught HM02, to test that too.
  party: [
    { species: 17, level: 32, moves: ['Fly', 'Wing Attack', 'Quick Attack', 'Sand-Attack'] }, // Pidgeotto
    { species: 5,  level: 32 }, // Charmeleon
    { species: 83, level: 28 }, // Farfetch'd
  ],

  // Item id: how many.
  bag: {
    hm02_fly: 1, hm01_cut: 1, bicycle: 1, town_map: 1, sky_chart: 1, helix_fossil: 1,
    potion: 5, poke_ball: 10, repel: 5, escape_rope: 2,
  },
};
