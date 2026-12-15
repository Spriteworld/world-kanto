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


  // hms
  has_cut: false, // have we been given the HM for cut
  has_flash: false, // have we been given the HM for flash
  // has_rock_smash: false, // have we been given the HM for rock_smash
  // has_fly: false, // have we been given the HM for fly
  has_strength: false, // have we been given the HM for strength
  // has_waterfall: false, // have we been given the HM for waterfall
  // has_diving: false, // have we been given the HM for diving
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

  // debug
  debug_fill_pokedex: false,
};
