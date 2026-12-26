import { GAMES } from '@spriteworld/data';
import pokedex from './pokedex.js';

/**
 * Default Kanto game definition — standard Gen 1 experience.
 */
export default {
  id:               'kanto',
  name:             'Kanto Classic',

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

  /** Where a white-out sends the player before they have a heal location: home, in front of Mom (FRLG). */
  defaultHealLocation: { map: 'KantoHeroHouseF1', x: 8, y: 6, charLayer: 'ground' },

  /**
   * Wild encounter species pool.
   *   'gen_1'    → nat_dex_id 1–151
   *   'gen_2'    → nat_dex_id 152–251
   *   'gen_3'    → nat_dex_id 252–386
   *   [min, max] → inclusive id range
   *   number[]   → explicit nat_dex_id list
   */
  availablePokemon: 'gen_1',

  /** Experience rate multiplier (1.0 = normal, 2.0 = double, 0.5 = half). */
  expRateMultiplier: 1.0,

  /**
   * Controls when the evolution of a pokemon is triggered during battle.
   *   'true'  — evolution is deferred until the end of the battle, 
   *            allowing the pokemon to continue fighting until the battle concludes.
   *   'false' — evolution occurs immediately when the pokemon reaches the required level, 
   *            interrupting combat to play the evolution sequence.
   */
  deferEvolution:   true,

  /**
   * Nuzlocke rule: only the first wild Pokémon met in each encounter zone can be caught (the zone is used up when
   * that first battle ends, caught or not). Options → Game Controls switches it during play.
   */
  catchFirstEncounter: false,

  /**
   * Nuzlocke rule: a Pokémon that faints is dead (no healing, no revives) and losing the whole party is game over.
   * Options → Game Controls switches it during play.
   */
  permadeath:       false,

  /**
   * Move learnset source for wild Pokémon and trainer Pokémon with no explicit moves.
   *   'vanilla' — FRLG level-up learnset (most recently learned, up to 4)
   *   'random'  — random moves from the full FRLG move pool (same count as
   *               the vanilla learnset would give at that level, min 1);
   *               at least 1 damaging move guaranteed
   *   '4random' — always 4 random moves from the full FRLG move pool;
   *               at least 1 damaging move guaranteed
   */
  learnsets:        'vanilla',

  /**
   * Encounter table source.
   *   'vanilla' — use the map's encounter-table from Tiled map-settings property
   *   'random'  — seeded-random table generated from availablePokemon pool
   */
  encounterTables:  'vanilla',

  /**
   * Whether visible overworld Pokémon encounters are enabled globally.
   * Individual maps can still opt out via map-settings['ow-encounters'] = false.
   */
  owEncounters:     true,

  /**
   * Blind trainers: when true, trainers never spot the player by line of sight; they battle only when talked to.
   * Options → Game Controls switches it during play.
   */
  blindTrainers:    false,

  /**
   * Starter Pokémon offered to the player (e.g. in Oak's lab).
   * Each entry is a nat_dex_id. Index 1/2/3 maps to pokeball1/2/3.
   * Use the `give_starter` script command with `index` 1, 2, or 3 to award the
   * corresponding Pokémon.
   */
  starterMon:       [1, 7, 4],

  /**
   * Items in the PC's item storage when a new game starts (`{ id, qty }`; id as in ITEM_IDS, qty defaults to 1).
   * `[]` starts the PC empty. FRLG `gNewGamePCItems` is one Potion.
   */
  startPcItems:     [{ id: 'potion', qty: 1 }],

  /**
   * Multiplier applied to trainer prize money. Final payout is
   * `highestTeamLevel × 50 × prizeMoneyMultiplier`. 1.0 = standard Gen 1 rate.
   */
  prizeMoneyMultiplier: 1.0,

  /**
   * Entrance randomizer.
   *   'vanilla' — warps go to their authored destinations
   *   'random'  — warp destinations are shuffled (seeded by save seed)
   */
  entranceRandomizer: 'vanilla',

  /**
   * When true, teaching a TM does not consume it (Gen 5+ reusable TMs).
   * When false, TMs are single-use and removed from the bag after teaching.
   */
  infiniteTMs: false,


  /**
   * Battle features: single battle rules changed without changing the
   * generation. Every key is listed with the generation's default; a key
   * left out (or null) follows the generation. See battle docs/BattleFeatures.md.
   */
  battleFeatures: {
    // Values below are the Gen 3 defaults (this world's game is FireRed); (Gen N+) = mainline default from that gen.
    physicalSpecialSplit:      true,        // moves are physical or special by the move itself, not by its type (Gen 4+; FireRed: false)
    critStages:                'gen3',      // crit chance: 'gen1' by base Speed | 'gen2' | 'gen3' | 'gen6' | 'gen7' stage tables
    typeChart:                 'gen2',      // 'gen1' (no Steel/Dark) | 'gen2' (Gen 2–5) | 'modern' (Gen 6+, adds Fairy and Fairy typings)
    abilities:                 true,        // Pokémon have abilities (Gen 3+)
    heldItems:                 true,        // held items work in battle (Gen 2+); false: Pokémon keep their item but it does nothing
    retargetFaintedTargets:    true,        // move aimed at a foe that fainted this turn hits the other foe; false: it fails
    criticalCapture:           false,       // critical captures: a rare throw that needs one shake to catch (Gen 5+)
    catchExp:                  false,       // catching a wild Pokémon gives the active battler EXP (Gen 6+)
    expShare:                  'hold-item', // Exp. Share: 'hold-item' (Gen 2–5) | 'key-item' (Gen 6–7) | 'toggle' | 'always-on' (Gen 8+)
    useModernCritMultiplier:   false,       // a critical hit does ×1.5 instead of ×2 (Gen 6+)
    useModernSpreadMultiplier: false,       // a move hitting 2+ targets does ×0.75 instead of ×0.5 (Gen 4+)
    useModernBurnDamage:       false,       // burn deals 1/16 max HP a turn instead of 1/8 (Gen 7+)
    useModernParalysisSpeed:   false,       // paralysis halves Speed instead of quartering it (Gen 7+)
    useModernSleepTurns:       false,       // sleep lasts 1–3 turns instead of the generation's own (Gen 3: 2–5) (Gen 5+)
    useModernConfusionSelfHit: false,       // confused Pokémon hit themselves 1/3 of the time instead of 1/2 (Gen 7+)
    useModernAbilityWeather:   false,       // Drizzle/Drought/Sand Stream weather lasts 5 turns instead of forever (Gen 6+)
    useModernSandstormSpDef:   false,       // sandstorm raises Rock types' Sp. Def ×1.5 (Gen 4+)
    useModernBlizzard:         false,       // Blizzard never misses in hail or snow (Gen 4+)
    iceWeather:                'HAIL',      // the weather Hail and Snow Warning set: 'HAIL' | 'SNOW' (Gen 9+)
    useModernMultiHitOdds:     false,       // 2–5 hit moves: 2/3/4/5 hits at 35/35/15/15% instead of 37.5/37.5/12.5/12.5% (Gen 5+)
    useModernSpreadTargets:    false,       // any move hitting 2+ targets (Earthquake) gets the spread cut, not only both-foe moves (Gen 4+)
    useModernSpikes:           true,        // Spikes stack 3 layers (1/8, 1/6, 1/4 HP) instead of 1 layer (Gen 3+)
    useModernScaledExp:        false,       // EXP scaled by the level gap between winner and loser instead of flat (Gen 5, Gen 7+)
    useModernExpSplit:         false,       // every participant gets the full EXP (an Exp. Share holder half) instead of sharing it (Gen 6+)
    abilityGen:                3,           // abilities as in generation N, 3–9: Lightning Rod draws allies' Electric moves (4+), absorbs them, Sp. Atk +1 (5+)
    badgeBoosts:               'gen3',      // badge stat boosts from player.badges: 'gen1' | 'gen2' (×9/8 staged) | 'gen3' (×1.1) | 'none' (Gen 4+)
    pickupTable:               'emerald',   // what Pickup finds after a win: 'emerald' (by level) | 'frlg' (berries)
    blackoutMoney:             'badges',    // money lost on a blackout: 'half' (Gen 1–3, RSE) | 'badges' (highest level × badge table; FRLG, Gen 4+)
    canTrainerMonBeShiny:      false,       // trainer Pokémon can be shiny at the normal odds (no game allows it); a team entry marked shiny always is
    faithfulBugsGen1:          false,       // Gen 1 bugs: Focus Energy, 1/256 miss, Ghost can't hit Psychic, Leech Seed/Toxic, escape/stat overflow …
    faithfulBugsGen2:          false,       // Gen 2 bugs: catch status bonus, Moon/Love Ball, Foresight accuracy, escape overflow …
  },

  /**
   * When true, every newly generated Pokémon (wild, trainer, starter, gift)
   * is rolled with 31 in all six IV slots. Does not retroactively update
   * Pokémon already in the save — only affects freshly built ones.
   */
  maxIvs: false,

  /**
   * When true, spinner trainers (movement-behavior: spinner / config.spin =
   * true) cast their line-of-sight in all four cardinal directions at once
   * instead of only the direction they're currently facing. Effectively
   * makes them impossible to sneak past — useful for ROM-hack-style
   * difficulty mods. When false (default, classic Gen 1–5 behavior), a
   * spinner only sees in its current facing direction, so players can
   * time their movement to slip past while the trainer is turned away.
   * Static trainers (no spin) always use single-direction sight regardless
   * of this flag.
   */
  impassibleSpinners: false,

  /**
   * The game flags for the gym badges, in the order the region hands them out (badge 1 first). Battles get the
   * owned ones as badge numbers 1–8 (`player.badges`: badge stat boosts, the blackout money table).
   */
  badgeFlags: [
    'has_boulderbadge', 'has_cascadebadge', 'has_thunderbadge', 'has_rainbowbadge',
    'has_soulbadge', 'has_marshbadge', 'has_volcanobadge', 'has_earthbadge',
  ],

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

  /**
   * The quest system (docs/Quests.md): the QUEST LOG, the pause-screen quest tracker, quest banners and every
   * quest in worlds/kanto/quests.js. false keeps only the story quests, running silently behind the story scripts.
   */
  quests: true,

  /** Maximum money the player can hold. Gains are clamped to this ceiling. */
  maxMoney: 999_999,

  /** Maximum Pokémon level. Level-ups and Rare Candies stop at this cap. */
  maxLevel: 100,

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
