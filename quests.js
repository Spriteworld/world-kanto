/**
 * Kanto's quests (character docs/Quests.md). Each is plain data: who gives it and where, its stages and their
 * objectives, and what it gives on completion. The map scripts move a quest on with `quest_start` /
 * `quest_advance` / `quest_complete` and read it with `if_quest` or the `quest:<id>` derived flag.
 *
 * `giver` / `receiver` scenes are where the QUEST LOG's Town Map marks them: a town or route, so a quest whose NPC
 * stands in a shared interior (the POKé MART) is marked at the town it is in.
 */

/**
 * One of PROF. OAK's aides, who gives `item` for owning `count` species. The aide's script starts it when the player
 * is short (master/maps/frlg_aides.py), so the log and tracker count up to it.
 */
const aide = (id, item, count, scene, flag) => ({
  id,
  name: `AIDE: ${item}`,
  category: 'side',
  summary: `PROF. OAK's aide has the ${item} for you once you own ${count} kinds of POKéMON.`,
  giver:    { name: "OAK's aide", scene },
  receiver: { name: "OAK's aide", scene },
  stages: [
    {
      text: `Own ${count} kinds of POKéMON.`,
      auto: true,
      objectives: [{ kind: 'catch', count, text: `Own ${count} kinds of POKéMON` }],
    },
    {
      text: `Go back to OAK's aide for the ${item}.`,
      auto: true,
      objectives: [{ kind: 'flag', flag, text: `Get the ${item}` }],
    },
  ],
});

export default [
  {
    id: 'oaks_parcel',
    name: "OAK's Parcel",
    category: 'story',
    summary: 'The VIRIDIAN CITY POKé MART clerk asked you to take PROF. OAK the parcel he ordered.',
    giver:    { name: 'POKé MART clerk', scene: 'KantoViridianCity' },
    receiver: { name: 'PROF. OAK', scene: 'KantoPalletTown' },
    stages: [
      {
        text: "Take OAK's Parcel to PROF. OAK's lab in PALLET TOWN.",
        objectives: [{ kind: 'deliver', item: 'oaks_parcel', to: 'PROF. OAK' }],
      },
    ],
    // The lab's script gives the POKéDEX and POKé BALLS itself (map-settings script, variant oak_gives_dex).
  },
  {
    // BILL gives the ticket (master/maps/frlg_gifts.py), the CAPTAIN HM01 (frlg_hms.py).
    id: 'ss_ticket',
    name: 'The S.S. ANNE',
    category: 'story',
    summary: 'BILL gave you his S.S. TICKET, for the party aboard the S.S. ANNE.',
    giver:    { name: 'BILL', scene: 'KantoRoute25' },
    receiver: { name: 'CAPTAIN', scene: 'KantoVermilionCity' },
    startsWhen: { kind: 'flag', flag: 'got_ss_ticket' },
    stages: [
      {
        text: 'See the CAPTAIN of the S.S. ANNE in VERMILION CITY.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'has_cut', text: "Visit the S.S. ANNE's CAPTAIN" }],
      },
    ],
  },
  {
    // The chairman gives the voucher and the clerk swaps it (master/maps/frlg_cycling.py).
    id: 'bike_voucher',
    name: 'BIKE VOUCHER',
    category: 'side',
    summary: 'The POKéMON FAN CLUB chairman gave you a BIKE VOUCHER, good for a free BICYCLE.',
    giver:    { name: 'CHAIRMAN', scene: 'KantoVermilionCity' },
    receiver: { name: 'BIKE SHOP clerk', scene: 'KantoCeruleanCity' },
    startsWhen: { kind: 'have_item', item: 'bike_voucher' },
    stages: [
      {
        text: 'Take the BIKE VOUCHER to the BIKE SHOP in CERULEAN CITY.',
        auto: true,
        objectives: [{ kind: 'have_item', item: 'bicycle', text: 'Swap the BIKE VOUCHER for a BICYCLE' }],
      },
    ],
  },
  {
    // The robbed house's owner starts it; the thief hands the TM back once beaten (master/maps/frlg_gifts.py).
    id: 'stolen_tm',
    name: 'The stolen TM',
    category: 'side',
    summary: 'TEAM ROCKET robbed a house in CERULEAN CITY and took a TM for DIG.',
    giver:    { name: 'Robbed HIKER', scene: 'KantoCeruleanCity' },
    receiver: { name: 'ROCKET thief', scene: 'KantoCeruleanCity' },
    stages: [
      {
        text: 'Catch the thief behind the robbed house in CERULEAN.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'got_tm28_from_rocket', text: 'Get TM28 back' }],
      },
    ],
  },
  {
    // Started by talking to BILL as a POKéMON; its end leads into `ss_ticket` (master/maps/frlg_gifts.py).
    id: 'help_bill',
    name: "BILL's experiment",
    category: 'story',
    summary: 'BILL got himself combined with a POKéMON.',
    giver:    { name: 'BILL', scene: 'KantoRoute25' },
    receiver: { name: 'BILL', scene: 'KantoRoute25' },
    stages: [
      {
        text: "Run the Cell Separator on BILL's PC.",
        auto: true,
        objectives: [{ kind: 'flag', flag: 'helped_bill', text: 'Help BILL out of the TELEPORTER' }],
      },
      {
        text: 'Talk to BILL. He wants to thank you.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'got_ss_ticket', text: 'Talk to BILL' }],
      },
    ],
  },
  {
    // Either of MT. MOON's fossils. OLD AMBER is the museum's, and no part of this.
    id: 'fossil',
    track: false, // found long before CINNABAR ISLAND can be reached
    name: 'The MT. MOON fossil',
    category: 'side',
    summary: 'You found a fossil in MT. MOON. A lab on CINNABAR ISLAND brings them back to life.',
    giver:    { name: 'MIGUEL', scene: 'KantoMtMoonBF2' },
    receiver: { name: 'Fossil scientist', scene: 'KantoCinnabarIsland' },
    startsWhen: { kind: 'any', of: [
      { kind: 'have_item', item: 'dome_fossil' }, { kind: 'have_item', item: 'helix_fossil' },
      { kind: 'flag', flag: 'dome_fossil_in_lab' }, { kind: 'flag', flag: 'helix_fossil_in_lab' },
    ] },
    stages: [
      {
        text: "Take the fossil to CINNABAR ISLAND's POKéMON LAB.",
        auto: true,
        objectives: [{ kind: 'any', text: 'Give the fossil to the scientist', of: [
          { kind: 'flag', flag: 'dome_fossil_in_lab' }, { kind: 'flag', flag: 'helix_fossil_in_lab' },
          { kind: 'flag', flag: 'revived_mt_moon_fossil' },
        ] }],
      },
      {
        text: 'Go for a walk, then come back to the POKéMON LAB.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'revived_mt_moon_fossil', text: 'Collect the revived POKéMON' }],
      },
    ],
  },
  {
    id: 'tea',
    name: 'TEA for the guards',
    category: 'story',
    summary: "SAFFRON CITY's guards let nobody through, but they are thirsty.",
    giver:    { name: 'Old woman', scene: 'KantoCeladonCity' },
    receiver: { name: 'Gate guards', scene: 'KantoSaffronCity' },
    startsWhen: { kind: 'flag', flag: 'got_tea' },
    stages: [
      {
        text: "Take the TEA to a guard at one of SAFFRON's gates.",
        auto: true,
        objectives: [{ kind: 'flag', flag: 'guards_got_tea', text: 'Give a guard the TEA' }],
      },
    ],
  },
  {
    // From the GAME CORNER's grunt to a woken SNORLAX. A game part of the way there goes straight to its own stage.
    id: 'team_rocket',
    name: 'TEAM ROCKET',
    category: 'story',
    summary: "TEAM ROCKET hid under CELADON's GAME CORNER, and held MR. FUJI in POKéMON TOWER.",
    giver:    { name: 'ROCKET grunt', scene: 'KantoCeladonCity' },
    receiver: { name: 'SNORLAX', scene: 'KantoRoute12' },
    startsWhen: { kind: 'defeat_trainer', trainer: 'CeladonCityGameCornerGrunt1' },
    stages: [
      {
        text: "Look behind the poster in CELADON's GAME CORNER.",
        receiver: { name: 'GAME CORNER', scene: 'KantoCeladonCity' },
        auto: true,
        objectives: [{ kind: 'flag', flag: 'opened_rocket_hideout', text: 'Find the hidden switch' }],
      },
      {
        text: 'Find the LIFT KEY in the ROCKET HIDEOUT.',
        receiver: { name: 'ROCKET HIDEOUT', scene: 'KantoCeladonCity' },
        auto: true,
        objectives: [{ kind: 'have_item', item: 'lift_key' }],
      },
      {
        text: 'Take the lift to GIOVANNI and get the SILPH SCOPE.',
        receiver: { name: 'GIOVANNI', scene: 'KantoCeladonCity' },
        auto: true,
        objectives: [{ kind: 'have_item', item: 'silph_scope' }],
      },
      {
        text: "Rescue MR. FUJI at the top of LAVENDER's POKéMON TOWER.",
        receiver: { name: 'MR. FUJI', scene: 'KantoLavenderTown' },
        auto: true,
        objectives: [{ kind: 'flag', flag: 'rescued_mr_fuji', text: 'Rescue MR. FUJI' }],
      },
      {
        text: 'Visit MR. FUJI at his house in LAVENDER TOWN.',
        receiver: { name: 'MR. FUJI', scene: 'KantoLavenderTown' },
        auto: true,
        objectives: [{ kind: 'flag', flag: 'got_poke_flute', text: 'Get the POKé FLUTE' }],
      },
      {
        text: 'Wake a SNORLAX on ROUTE 12 or 16 with the POKé FLUTE.',
        auto: true,
        objectives: [{ kind: 'any', text: 'Wake a sleeping SNORLAX', of: [
          { kind: 'flag', flag: 'route12_snorlax' }, { kind: 'flag', flag: 'route16_snorlax' },
        ] }],
      },
    ],
  },
  {
    id: 'gold_teeth',
    name: 'The GOLD TEETH',
    category: 'side',
    summary: 'You found a set of GOLD TEETH in the SAFARI ZONE.',
    giver:    { name: 'SAFARI ZONE', scene: 'KantoFuchsiaCity' },
    receiver: { name: 'WARDEN', scene: 'KantoFuchsiaCity' },
    startsWhen: { kind: 'have_item', item: 'gold_teeth' },
    stages: [
      {
        text: 'Take the GOLD TEETH to the WARDEN in FUCHSIA CITY.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'has_strength', text: 'Give the WARDEN his teeth' }],
      },
    ],
  },
  {
    id: 'secret_key',
    name: 'The SECRET KEY',
    category: 'story',
    summary: "You found CINNABAR GYM's key in the burned-down POKéMON MANSION.",
    giver:    { name: 'POKéMON MANSION', scene: 'KantoCinnabarIsland' },
    receiver: { name: 'BLAINE', scene: 'KantoCinnabarIsland' },
    startsWhen: { kind: 'have_item', item: 'secret_key' },
    stages: [
      {
        text: 'Take the SECRET KEY to CINNABAR GYM and beat BLAINE.',
        auto: true,
        objectives: [{ kind: 'flag', flag: 'has_volcanobadge', text: 'Beat BLAINE' }],
      },
    ],
  },
  aide('aide_flash', 'HM05', 10, 'KantoRoute2', 'has_flash'),
  aide('aide_everstone', 'EVERSTONE', 20, 'KantoRoute10', 'got_everstone_from_aide'),
  aide('aide_itemfinder', 'ITEMFINDER', 30, 'KantoRoute11', 'got_itemfinder'),
  aide('aide_amulet_coin', 'AMULET COIN', 40, 'KantoRoute16', 'got_amulet_coin_from_aide'),
  aide('aide_exp_share', 'EXP. SHARE', 50, 'KantoRoute15', 'got_exp_share_from_aide'),
];
