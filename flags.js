export default {
  // pallet
  has_pokemon: false, // do we have pokemon yet?
  has_pokedex: false, // have we been given the pokedex?
  has_running_shoes: false, // from PROF. OAK's aide in Pewter, once BROCK is beaten; no running (nor Always Run) without them
  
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
  
  // pewter museum 1F (maps/frlg_museum.py)
  pewter_museum_ticket: false, // paid the ¥50
  got_old_amber: false, // from the scientist in the back
  tutor_seismic_toss: false, // each tutor teaches one Pokémon
  tutor_explosion: false,

  // mt moon
  got_fossil_from_mt_moon: false, // took a fossil on B2F (Miguel took the other); hides both
  got_dome_fossil: false,
  got_helix_fossil: false,
  
  // cerulean
  has_bike: true, // have we got the bike?


  // prof. oak's aides
  got_dexnav: false, // Oak's aide, his lab (once the player has the Pokédex)
  got_jump_boots: false, // the hiker in Fuchsia City
  got_sky_chart: false, // set in saves from when the girl on route 16 gave it: the one on Cinnabar Island isn't there then
  got_fame_checker: false, // the rival, once beaten in cerulean city
  got_teachy_tv: false, // the old man, after his tutorial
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

  got_route1_potion: false, // the mart clerk on route 1 gave us a Potion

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

  // the guards on the way to the Pokémon League who have seen their badge (frlg_guards.py)
  shown_boulderbadge: false,
  shown_cascadebadge: false,
  shown_thunderbadge: false,
  shown_rainbowbadge: false,
  shown_soulbadge: false,
  shown_marshbadge: false,
  shown_volcanobadge: false,
  shown_earthbadge: false,

  // FRLG object flags (build_kanto_frlg.py events stage). true = the object
  // is gone: a static Pokémon was battled, or the story moved the NPC on.
  hide_zapdos: false, // Power Plant
  hide_articuno: false, // Seafoam Islands B4F
  hide_mewtwo: false, // Cerulean Cave B1F
  hide_moltres: false, // Mt. Ember's summit
  hide_power_plant_electrode_1: false, // Power Plant "item" Electrodes
  hide_power_plant_electrode_2: false,
  hide_cerulean_cave_guard: false, // guard leaves after the Elite Four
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
  visited_one_island: false,
  visited_two_island: false,
  visited_three_island: false,
  visited_four_island: false,
  visited_five_island: false,
  visited_six_island: false,
  visited_seven_island: false,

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

  // Gifts and one-off sales (master/maps/frlg_gifts.py)
  bought_magikarp: false, // the salesman in the Mt. Moon Pokémon Center
  got_tea: false, // Celadon Mansion
  guards_got_tea: false, // one drink opens all four Saffron gates (master/maps/frlg_saffron.py)
  got_tm28_from_rocket: false, // the thief behind the robbed house in Cerulean gave the TM back and left
  told_to_keep_tm28: false, // the robbed house's owner let them keep it
  got_eevee: false, // Celadon Mansion' roof room
  got_tm16_from_thirsty_girl: false, // Celadon Department Store's roof: for FRESH WATER
  got_tm20_from_thirsty_girl: false, // for SODA POP
  got_tm33_from_thirsty_girl: false, // for LEMONADE
  got_old_rod: false, // Vermilion City
  got_good_rod: false, // Fuchsia City
  got_super_rod: false, // Route 12
  rescued_mr_fuji: false, // Pokémon Tower 7F: he is back at his house
  got_poke_flute: false,
  got_tm27: false, // Route 12's gate
  got_tm29_from_mr_psychic: false, // Saffron City
  got_hitmon_from_dojo: false, // the Dojo's prize is taken: one of the next two
  got_hitmonlee_from_dojo: false,
  got_hitmonchan_from_dojo: false,
  got_lapras_from_silph: false, // Silph Co. 7F
  got_master_ball_from_silph: false, // Silph Co. 11F
  fossil_in_lab: false, // the Cinnabar lab is reviving a fossil: one of the next three
  helix_fossil_in_lab: false,
  dome_fossil_in_lab: false,
  old_amber_in_lab: false,
  revived_mt_moon_fossil: false, // the lab gave back the DOME or HELIX FOSSIL as a Pokémon (quest `fossil`)
  fossil_ready: false, // it is alive again (the player left and came back through the lab's entrance)
  helped_bill: false, // Sea Cottage: Bill is himself again
  got_ss_ticket: false,

  // The Sevii Islands' story (master/maps/frlg_sevii_story.py, frlg_sevii_south.py)
  celio_wished_luck: false,
  dotted_hole_open: false,
  dunsparce_nugget: false,
  ember_password_heard: false,
  ember_rockets: false,
  got_aurora_ticket: false,
  got_mystic_ticket: false,
  got_togepi_egg: false,
  heracross_shown: false,
  icefall_rockets_gone: false,
  league_champion_beaten: false, // in this run of the League (master/maps/frlg_league_again.py)
  // In this run too, for the Elite Four's doors (master/maps/frlg_doors.py): beaten, and walked in on
  league_agatha_beaten: false,
  league_agatha_entered: false,
  league_bruno_beaten: false,
  league_bruno_entered: false,
  league_lance_beaten: false,
  league_lance_entered: false,
  league_lorelei_beaten: false,
  league_lorelei_entered: false,
  lorelei_returns: false,
  lostelle_missing: false,
  lostelle_rescued: false,
  oak_leads_to_lab: false, // from Pallet Town, to make the POKéDEX the NATIONAL DEX
  oak_visited_pallet: false,
  recovered_ruby: false,
  recovered_sapphire: false,
  rocket_warehouse_beaten: false,
  rocket_warehouse_open: false,
  ruin_valley_scientist: false,
  sapphire_stolen: false,
  selphy_home: false,
  selphy_waits: false, // for the POKéMON in the game variable `selphy_wish`
  sevii_bill_came: false, // to One Island, with the player
  sevii_bill_here: false,
  sevii_bill_leads: false,
  sevii_bill_waiting: false, // Cinnabar Island: Bill waits for the player to go to One Island
  sevii_detour_finished: false,
  sevii_gem_quest: false,
  sevii_linked: false, // Celio's machine works: Lorelei is back, and the League's door is open again
  sevii_meteorite_given: false,
  sevii_rainbow_pass: false, // the ferry goes to Four to Seven Island
  sevii_rival_four: false,
  sevii_rival_six: false,
  sevii_ship_at_cinnabar: false,
  sevii_started: false,
  tanoby_key_1: false,
  tanoby_key_2: false,
  tanoby_key_3: false,
  tanoby_key_4: false,
  tanoby_key_5: false,
  tanoby_key_6: false,
  tanoby_key_7: false,
  tanoby_unlocked: false, // the seven boulders of Tanoby Key are in place
  tectonix_lemonade: false,
  three_island_antibikers: false,
  three_island_bikers: false,
  three_island_bikers_beaten: false,
  three_island_boss_heard: false,
  three_island_full_restore: false,
  togepi_no_room: false,
  tutor_blast_burn: false,
  tutor_body_slam: false,
  tutor_counter: false,
  tutor_double_edge: false,
  tutor_dream_eater: false,
  tutor_frenzy_plant: false,
  tutor_hydro_cannon: false,
  tutor_mega_kick: false,
  tutor_mega_punch: false,
  tutor_metronome: false,
  tutor_mimic: false, // COPYCAT, for a POKé DOLL
  tutor_rock_slide: false,
  tutor_softboiled: false,
  tutor_substitute: false,
  tutor_swords_dance: false,
  tutor_thunder_wave: false,
  two_island_shop_1: false,
  two_island_shop_2: false,
  two_island_shop_3: false,
  warehouse_way_back: false,

  // Navel Rock, Birth Island and Trainer Tower (master/maps/frlg_sevii_legends.py)
  deoxys_done: false,
  deoxys_flew: false,
  ho_oh_done: false,
  ho_oh_flew: false,
  lugia_done: false, // caught, or it beat the player: gone for good
  lugia_flew: false, // beaten or run from: back once the League is won again
  tower_challenge: false, // on a challenge in Trainer Tower: one of the next four
  tower_double: false,
  tower_floor_1: false,
  tower_floor_2: false,
  tower_floor_3: false,
  tower_floor_4: false,
  tower_floor_5: false,
  tower_floor_6: false,
  tower_floor_7: false,
  tower_floor_8: false,
  tower_knockout: false,
  tower_mixed: false,
  tower_prize_double: false,
  tower_prize_knockout: false,
  tower_prize_mixed: false,
  tower_prize_single: false,
  tower_single: false,
  tower_timed: false, // the OWNER read the clock of this challenge
};
