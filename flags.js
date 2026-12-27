export default {
  // pallet
  has_pokemon: false, // do we have pokemon yet?
  has_pokedex: false, // have we been given the pokedex?
  has_running_shoes: true, // do we have the running shoes?
  
  // lab
  rival_has_bulbasaur: false, // rival picked bulbasaur
  rival_has_charmander: false, // rival picked charmander
  rival_has_squirtle: false, // rival picked squirtle
  
  // veridian
  got_oaks_parcel: false, // we got oaks parcel
  seen_battle_tutorial: false, // did we see the battle tutorial yet?

  route12_snorlax: false, // has route 12 snorlax been moved? (Poké Flute, trigger "item")
  route16_snorlax: false, // has route 16 snorlax been moved? (Poké Flute, trigger "item")
  
  // rival battles after Oak's Lab (set once that fight is over; the team follows rival_has_*)
  defeated_rival_route22_early: false, // route 22, after the pokedex (also set by the cerulean fight)
  defeated_rival_cerulean: false, // cerulean city, north exit
  defeated_rival_ss_anne: false, // s.s. anne 2f corridor
  defeated_rival_pokemon_tower: false, // pokemon tower 2f
  defeated_rival_silph: false, // silph co. 7f
  defeated_rival_route22_late: false, // route 22, after the earth badge
  defeated_rival_champion: false, // champion's room, indigo plateau
  
  // mt moon
  got_fossil_from_mt_moon: false, // took a fossil on B2F (Miguel took the other); hides both
  got_dome_fossil: false,
  got_helix_fossil: false,
  
  // cerulean
  has_bike: true, // have we got the bike?


  // prof. oak's aides
  got_dexnav: false, // Oak's aide, his lab (once the player has the Pokédex)
  got_sky_chart: false, // the girl who gives HM02, route 16 (frlg_hms.py)
  got_itemfinder: false, // Oak's aide, route 11 gate 2F (30 species owned)
  got_everstone_from_aide: false, // Oak's aide, route 10 pokemon center (20 species owned)
  got_exp_share_from_aide: false, // Oak's aide, route 15 gate 2F (50 species owned)
  got_amulet_coin_from_aide: false, // Oak's aide, route 16 gate 2F (40 species owned)

  // in-game trades already made, by the Pokémon given (maps/frlg_trades.py)
  did_mimien_trade: false, // Mr. Mime, route 2
  did_zynx_trade: false, // Jynx, cerulean city
  did_ms_nido_trade: false, // Nidoran♀, underground path (route 5)
  did_ch_ding_trade: false, // Farfetch'd, vermilion city
  did_nina_trade: false, // Nidorina, route 11 gate 2F
  did_marc_trade: false, // Lickitung, route 18 gate 2F
  did_esphere_trade: false, // Electrode, cinnabar lab
  did_tangeny_trade: false, // Tangela, cinnabar lab
  did_seelor_trade: false, // Seel, cinnabar lab

  got_vs_seeker: false, // the woman in vermilion's pokemon center gave us the VS Seeker

  // hms
  has_cut: false, // have we been given the HM for cut
  has_flash: false, // have we been given the HM for flash
  has_rock_smash: false, // have we been given the HM for rock_smash
  has_fly: false, // have we been given the HM for fly
  has_strength: false, // have we been given the HM for strength
  has_waterfall: false, // have we been given the HM for waterfall
  has_dive: false, // have we been given the HM for dive
  has_surf: false, // have we been given the HM for surf
  // has_whirlpool: false, // have we been given the HM for whirlpool

  // pokedex
  national_dex: false, // have we unlocked the national dex?

  // badges
  has_boulderbadge: false, // have we got the boulder badge?
  has_cascadebadge: false, // have we got the cascade badge?
  has_thunderbadge: false, // have we got the thunder badge?
  has_rainbowbadge: false, // have we got the rainbow badge?
  has_soulbadge: false, // have we got the soul badge?
  has_marshbadge: false, // have we got the marsh badge?
  has_volcanobadge: false, // have we got the volcano badge?
  has_earthbadge: false, // have we got the earth badge?

  // FRLG object flags (build_kanto_frlg.py events stage). true = the object
  // is gone: a static Pokémon was battled, or the story moved the NPC on.
  hide_zapdos: false, // Power Plant
  hide_articuno: false, // Seafoam Islands B4F
  hide_mewtwo: false, // Cerulean Cave B1F
  hide_moltres: false, // Victory Road 2F (its Red/Blue spot; Mt. Ember isn't built)
  hide_power_plant_electrode_1: false, // Power Plant "item" Electrodes
  hide_power_plant_electrode_2: false,
  hide_cerulean_cave_guard: false, // guard leaves after the Elite Four
  hide_celadon_rockets: false, // Rocket Hideout cleared
  hide_saffron_rockets: false, // Silph Co. freed

  // visited poke centers
  visited_pallet: true,
  visited_viridian: false,
  visited_pewter: false,
  visited_mtmoon: false,
  visited_cerulean: false,
  visited_rock_tunnel: false,
  visited_vermilion: false,
  visited_lavender: false,
  visited_saffron: false,
  visited_celadon: false,
  visited_fuchsia: false,
  visited_cinnabar: false,
  visited_indigo: false,

  // routes been to, for the Fly to Routes rule (flyPoints.js)
  visited_route1: false,
  visited_route2: false,
  visited_route3: false,
  visited_route4: false,
  visited_route5: false,
  visited_route6: false,
  visited_route7: false,
  visited_route8: false,
  visited_route9: false,
  visited_route10: false,
  visited_route11: false,
  visited_route12: false,
  visited_route13: false,
  visited_route14: false,
  visited_route15: false,
  visited_route16: false,
  visited_route18: false,
  visited_route19: false,
  visited_route20: false,
  visited_route21: false,
  visited_route22: false,
  visited_route23: false,
  visited_route24: false,
  visited_route25: false,

  // debug
  debug_fill_pokedex: false,

  on_cycling_road: false, // between Cycling Road's gates: no getting off the bike (src/utilities/cyclingRoad.js)
  got_bike_voucher: false, // the Fan Club's chairman has given the BIKE VOUCHER

  got_coin_case: false, // from the busted man in Celadon's Restaurant
  got_10_coins_from_gambler: false, // the three gamblers of the Game Corner who give coins away
  got_20_coins_from_gambler: false,
  got_20_coins_from_gambler_2: false,
  opened_rocket_hideout: false, // the switch behind the Game Corner's poster has uncovered the stairs

  calmed_marowak_ghost: false, // the ghost on Pokémon Tower 6F, CUBONE's mother, has gone

  // boulder puzzles, cleared again outside (boulderReset.js)
  victory_road_1f_switch: false, // the floor switch has opened 1F's rock barrier
  victory_road_2f_switch_1: false, // 2F's west switch
  victory_road_2f_switch_2: false, // 2F's middle switch
  victory_road_3f_switch: false, // 3F's switch
  victory_road_3f_boulder_fell: false, // 3F's boulder went down the hole: it is on 2F, for switch 2
  seafoam_1f_boulder_1_fell: false, // each boulder down a hole is on the next floor down
  seafoam_1f_boulder_2_fell: false,
  seafoam_b1f_boulder_1_fell: false,
  seafoam_b1f_boulder_2_fell: false,
  seafoam_b2f_boulder_1_fell: false, // both of these: B3F's current is stopped
  seafoam_b2f_boulder_2_fell: false,
  seafoam_b3f_boulder_1_fell: false, // both of these: B4F's current is stopped
  seafoam_b3f_boulder_2_fell: false,

  // Silph Co.'s doors, each opened for good with the Card Key (master/maps/frlg_doors.py)
  silph_2f_door_1: false,
  silph_2f_door_2: false,
  silph_3f_door_1: false,
  silph_3f_door_2: false,
  silph_4f_door_1: false,
  silph_4f_door_2: false,
  silph_5f_door_1: false,
  silph_5f_door_2: false,
  silph_5f_door_3: false,
  silph_6f_door: false,
  silph_7f_door_1: false,
  silph_7f_door_2: false,
  silph_7f_door_3: false,
  silph_8f_door: false,
  silph_9f_door_1: false,
  silph_9f_door_2: false,
  silph_9f_door_3: false,
  silph_9f_door_4: false,
  silph_10f_door: false,
  silph_11f_door: false,

  pokemon_mansion_switch_state: false, // the Mansion's statues have been pressed: one half of its doors is open, the other shut

  // Cinnabar Gym: the quiz machine was answered right (beating the room's trainer opens its door too)
  cinnabar_gym_quiz_1: false,
  cinnabar_gym_quiz_2: false,
  cinnabar_gym_quiz_3: false,
  cinnabar_gym_quiz_4: false,
  cinnabar_gym_quiz_5: false,
  cinnabar_gym_quiz_6: false,
};
