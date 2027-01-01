/**
 * Kanto's own rules: roadblocks to add, move or take away, as the FireRed and LeafGreen randomizer for Archipelago has
 * them. Each is a field of the game definition's `roadblocks` and off (as in the game) by default. The maps aren't
 * edited: `changes` says what the rules in use make of them when they are loaded (docs/worlds.md "A world's own rules").
 *
 * No heavy imports: the title screen reads this before the world is loaded.
 */
import { MART_KEYS } from './martKeys.js';

// ─── The rules ───────────────────────────────────────────────────────────────

const ROADBLOCKS = 'Kanto Roadblocks';
const CHECKS = 'Kanto Badge Checks';
const DARK = 'Kanto Dark Places';

const names = labels => ({ format: v => labels[v] ?? String(v) });
const onOff = { values: [false, true], format: v => (v ? 'On' : 'Off'), fallback: false };
/** Off, On or whichever the save's seed draws (`draw`, src/worlds/worldRules.js). */
const orRandom = {
  values: [false, true, 'random'], format: v => (v === 'random' ? 'Random' : v ? 'On' : 'Off'), fallback: false, draw: rng => rng() < 0.5,
};
const choice = (labels) => {
  const values = Object.keys(labels);
  return { values, fallback: values[0], ...names(labels) };
};
const COUNTS = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const badges = n => (n === 0 ? 'Open' : n === 1 ? '1 badge' : `${n} badges`);
/** A number of badges, after any `labels` for other ways. */
const count = (labels, values = COUNTS) => ({
  values: [...Object.keys(labels), ...values], fallback: Object.keys(labels)[0], format: v => labels[v] ?? badges(v),
});

const rule = (name, group, label, how, help) => ({
  key: name, path: `roadblocks.${name}`, group, label, known: v => how.values.includes(v), ...how, help,
});

export const list = [
  rule('viridianCity', ROADBLOCKS, 'Viridian City', choice({ parcel: 'Parcel', open: 'Open' }), {
    parcel: 'The old man is in the way until you have the POKéDEX.',
    open: 'The old man is up from the start.',
  }),
  rule('pewterCity', ROADBLOCKS, 'Pewter City', choice({ boulder: 'Boulder', any: 'Any Badge', open: 'Open' }), {
    boulder: 'You can\'t go on to ROUTE 3 without the BOULDERBADGE.',
    any: 'You can\'t go on to ROUTE 3 without a badge.',
    open: 'Nobody stops you on the way to ROUTE 3.',
  }),
  rule('diglettsCave', ROADBLOCKS, 'Diglett\'s Cave', choice({ cut: 'Tree', smash: 'Rock' }), {
    cut: 'CUT opens the way to DIGLETT\'S CAVE from PEWTER.',
    smash: 'ROCK SMASH opens the way to DIGLETT\'S CAVE from PEWTER.',
  }),
  rule('route9', ROADBLOCKS, 'Route 9', choice({ cut: 'Tree', smash: 'Rock' }), {
    cut: 'CUT opens the way from CERULEAN to ROUTE 9.',
    smash: 'ROCK SMASH opens the way from CERULEAN to ROUTE 9.',
  }),
  rule('undergroundPaths', ROADBLOCKS, 'Underground', onOff, 'Rocks are in front of the UNDERGROUND PATHS. ROCK SMASH breaks them.'),
  rule('route10Waterfall', ROADBLOCKS, 'Rt. 10 Waterfall', onOff, 'A WATERFALL joins the north and the south of ROUTE 10.'),
  rule('pokemonTower', ROADBLOCKS, 'Pokémon Tower', onOff, 'The restless ghost waits by the first stairs, not near the top.'),
  rule('route12Boulders', ROADBLOCKS, 'Rt. 12 Boulders', onOff, 'Boulders are in the ways out of ROUTE 12. STRENGTH moves them.'),
  rule('route12Rocks', ROADBLOCKS, 'Rt. 12 Sea Rocks', onOff, 'You can\'t SURF around the sleeping POKéMON on ROUTE 12.'),
  rule('route16Rock', ROADBLOCKS, 'Rt. 16 Rock', onOff, 'CUT and ROCK SMASH get you past the sleeping POKéMON on ROUTE 16.'),
  rule('saffronRockets', ROADBLOCKS, 'Saffron Rockets', choice({ story: 'Story', door: 'Off the Door', gone: 'Gone' }), {
    story: 'TEAM ROCKET keeps you out of SILPH CO. until you help MR. FUJI.',
    door: 'Nobody is in front of SILPH CO.\'s door.',
    gone: 'TEAM ROCKET isn\'t in the streets of SAFFRON at all.',
  }),
  rule('elevators', ROADBLOCKS, 'Elevators', choice({ open: 'Open', locked: 'Lift Key', disabled: 'Out of Use' }), {
    open: 'The lifts in CELADON and SILPH CO. work.',
    locked: 'The lifts in CELADON and SILPH CO. need the LIFT KEY.',
    disabled: 'The lifts in CELADON and SILPH CO. don\'t work.',
  }),
  rule('martKeys', ROADBLOCKS, 'Mart Keys', onOff, 'Every MART is locked. Its key lies somewhere on the way to its town.'),
  rule('route23Trees', ROADBLOCKS, 'Rt. 23 Trees', onOff, 'Trees are in the way by ROUTE 23\'s sixth guard. CUT takes them down.'),
  rule('route23Waterfall', ROADBLOCKS, 'Rt. 23 Waterfall', onOff, 'A WATERFALL is in the way on ROUTE 23\'s water.'),
  rule('victoryRoadRocks', ROADBLOCKS, 'Victory Rd. Rocks', onOff, 'Rocks are around VICTORY ROAD\'s switches. ROCK SMASH breaks them.'),

  rule('viridianGym', CHECKS, 'Viridian Gym', { values: COUNTS.slice(0, 8), fallback: 7, format: badges }, 'The badges that open VIRIDIAN GYM.'),
  rule('route22Gate', CHECKS, 'Route 22 Gate', count({ boulder: 'Boulder' }), 'The badges you need to go through the gate to ROUTE 23.'),
  rule('route23Guards', CHECKS, 'Route 23 Guards', count({ each: 'One Each' }), 'ONE EACH: seven guards ask for a badge each. A number: only the first asks.'),
  rule('eliteFour', CHECKS, 'Elite Four', { values: COUNTS, fallback: 0, format: badges }, 'The badges you need to face the ELITE FOUR.'),
  rule('ceruleanCave', CHECKS, 'Cerulean Cave', count({ network: 'Network', champion: 'Champion' }), 'NETWORK: once CELIO\'s machine works. CHAMPION: once you beat the ELITE FOUR.'),

  rule('darkViridianForest', DARK, 'Viridian Forest', orRandom, 'VIRIDIAN FOREST is dark. FLASH lights it up. RANDOM: the seed decides.'),
  rule('darkMtMoon', DARK, 'Mt. Moon', orRandom, 'MT. MOON is dark. FLASH lights it up. RANDOM: the seed decides.'),
  rule('darkDiglettsCave', DARK, 'Diglett\'s Cave', orRandom, 'DIGLETT\'S CAVE is dark. FLASH lights it up. RANDOM: the seed decides.'),
  rule('darkRockTunnel', DARK, 'Rock Tunnel', { ...orRandom, fallback: true }, 'ROCK TUNNEL is dark. FLASH lights it up. RANDOM: the seed decides.'),
  rule('darkVictoryRoad', DARK, 'Victory Road', orRandom, 'VICTORY ROAD is dark. FLASH lights it up. RANDOM: the seed decides.'),
];

// ─── What they are made of ───────────────────────────────────────────────────

const rock = (name, x, y) => ({ type: 'rockSmash', name, x, y });
const boulder = (name, x, y) => ({ type: 'strengthBoulder', name, x, y });
const tree = (name, x, y) => ({ type: 'cutTree', name, x, y });
const drop = (...objects) => objects.map(name => ({ name, drop: true }));

/** Properties as Tiled saves them. */
const onlyIf = (key, comparison, value) => ({
  type: 'class', propertytype: 'only-if', value: { key, comparison, type: 'flag', value: [{ type: 'string', value: String(value) }] },
});
const fewerBadges = n => onlyIf('badge_count', 'lt', n);
const cmd = ([name, value]) => ({ type: 'class', propertytype: `cmd-${name}`, value: { cmd: name, ...value } });
const script = (...cmds) => ({ type: 'list', value: cmds.map(cmd) });
const branch = ([name, value], then, otherwise) => [name, { ...value, then: then.map(cmd), else: otherwise.map(cmd) }];
const say = text => ['text', { text }];

const needed = n => `${n} ${n === 1 ? 'badge' : 'badges'}`;

/**
 * What a guard who counts badges says, and does on the tiles beside them (`triggers`): as with the badge they ask for
 * otherwise (frlg_guards.py), `shown` is set as they first let the player by, and the tiles do nothing from then on.
 */
function badgeGuard(guard, triggers, n) {
  const shown = `shown_${guard.match(/([A-Z][a-z]+)BadgeGuard$/)[1].toLowerCase()}badge`;
  const stop = say(`Only TRAINERS with ${needed(n)}\nor more can go through.\n\nCome back when you have them!`);
  const asks = (...after) => branch(['if_flag', { key: 'badge_count', comparison: 'gte', value: String(n) }], [
    ['play_sound', { key: 'level_up' }], say('You have the badges for it!\nGo right ahead.'), ['set_flag', { key: shown, value: 'true' }],
  ], [['play_sound', { key: 'boo' }], stop, ...after]);
  return [
    { name: guard, props: { script: script(asks()) } },
    ...triggers.map(name => (n === 0 ? { name, drop: true } : { name, props: {
      only_if: onlyIf(shown, 'eq', false),
      script: script(
        ['look-npc', { direction: 'left', target: guard }],
        asks(['knockback', { direction: 'down', target: 'player', tiles: 1 }]),
        ['look-npc', { direction: 'down', target: guard }],
      ),
    } })),
  ];
}

const FIRST_GUARD = ['Route23CascadeBadgeGuard', ['Route23CascadeBadgeGuardTrigger0', 'Route23CascadeBadgeGuardTrigger3']];
const OTHER_GUARDS = {
  Thunder: [0, 3], Rainbow: [0, 3], Soul: [7, 8, 9], Marsh: [0, 1, 3], Volcano: [0, 2], Earth: [6, 7],
};

const CALMED = 'calmed_marowak_ghost';
/** The Marowak battle of the sixth floor (PokemonTowerF6Ghost1), pushing whoever loses it or runs away from the stairs. */
const ghost = (name, x, y) => ({ type: 'trigger', name, x, y, props: {
  trigger: 'enter',
  only_if: onlyIf(CALMED, 'eq', 'false'),
  script: script(
    say('Be gone…\nIntruders…'),
    ['start_battle', { type: 'wild', ghost: true, team: [{
      species: 'marowak', level: 30, gender: 'FEMALE', nature: 'serious',
      ivs: { hp: 31, attack: 31, defense: 31, 'special-attack': 31, 'special-defense': 31, speed: 31 },
    }] }],
    branch(['if_var', { key: 'battle_result', value: 'won' }], [
      say('The ghost was the restless spirit\nof CUBONE\'s mother!'), ['cry', { species: 'marowak' }],
      say('The mother\'s spirit was calmed.\n\nIt departed to the afterlife…'), ['set_flag', { key: CALMED, value: true }],
    ], [['move_player', { path: ['left'] }]]),
  ),
} });

/**
 * Gids of kanto_outside: a waterfall's three rows (Cape Brink's), water with its banks (Route 10's and 23's own), rock and
 * a fence. They change when tiles are added to the outdoor maps; roadblocks.test.js then says what they are now.
 */
export const TILES = {
  fall: [50, 51, 51],
  water: 2731,
  bank: { left: 2124, right: 2126, bottomLeft: 2131, bottom: 2132, bottomRight: 2133, cornerLeft: 2127, cornerRight: 2128 },
  rock: { top: 1721, face: 1730, left: 1707, right: 1708 },
  fence: { left: 1689, middle: 1691 },
};
const { water: WATER, bank: BANK, rock: ROCK, fence: FENCE } = TILES;
const FALL = TILES.fall.map(gid => [gid, gid, gid]);
const BOULDER = 3;   // kanto_interactables

const PANELS = {
  KantoSilphCoElevator: ['SilphCoElevatorPanel'],
  KantoCeladonCityDepartmentStoreElevator: ['CeladonCityDepartmentStoreElevatorPanel', 'CeladonCityDepartmentStoreElevatorPanel1'],
};
const panels = props => Object.fromEntries(Object.entries(PANELS).map(([map, on]) => [map, { objects: on.map(name => ({ name, props })) }]));
const canSee = (can, ...maps) => Object.fromEntries(maps.map(map => [map, { settings: { can_see: can } }]));
const dark = (...maps) => canSee(false, ...maps);

const ROCKETS = ['', 2, 3, 4, 5, 6, 7, 8].map(n => `SaffronCityRocketM${n}`);

/** What each rule does at a value other than the game's own: map → its changes (src/worlds/mapChanges.js). */
const CHANGES = {
  viridianCity: () => ({ KantoViridianCity: { objects: [
    ...drop('ViridianBattleTutorialEvent'),
    { name: 'VirdianBattleTutor', at: [15, 6], drop: true },          // lying in the way
    { name: 'VirdianBattleTutor', at: [13, 6], props: { only_if: null } },
  ] } }),
  pewterCity: how => ({ KantoPewterCity: { objects: ['PewterAide', 'PewterAideBlocksPlayerBeforeGymBadgeSecured']
    .map(name => (how === 'open' ? { name, drop: true } : { name, props: { only_if: fewerBadges(1) } })) } }),
  diglettsCave: () => ({ KantoRoute2: { objects: [{ name: 'Route2CutTree3', type: 'rockSmash' }] } }),
  route9: () => ({ KantoRoute9: { objects: [{ name: 'Route9CutTree1', type: 'rockSmash' }] } }),
  // On the tile outside each door. rocksmash.js leaves one out while the player comes out onto it.
  undergroundPaths: () => ({
    KantoRoute5: { add: [rock('UndergroundPathRock', 31, 32)] },
    KantoRoute6: { add: [rock('UndergroundPathRock', 31, 14)] },
    KantoRoute7: { add: [rock('UndergroundPathRock', 11, 36)] },
    KantoRoute8: { add: [rock('UndergroundPathRock', 13, 15)] },
  }),
  // From the lake, through the rock that was a mound, down the cliff to a pool in the grass.
  route10Waterfall: () => ({ KantoRoute10: {
    tiles: [
      { layer: 'ground', x: 26, y: 59, rows: [
        [null, null, BANK.cornerLeft, 0, BANK.cornerRight],
        [null, null, BANK.left, 0, BANK.right],
        [null, null, BANK.left, 0, BANK.right],
        [ROCK.top, ROCK.top, BANK.left, 0, BANK.right, ROCK.top],
        [ROCK.left, ROCK.face, 0, 0, 0, ROCK.face, ROCK.right],
        [ROCK.left, ROCK.face, 0, 0, 0, ROCK.face, ROCK.right],
        [null, null, 0, 0, 0],
        [null, null, BANK.left, 0, BANK.right],
        [null, null, BANK.bottomLeft, BANK.bottom, BANK.bottomRight],
      ] },
      { layer: 'floor', x: 28, y: 60, rows: Array(8).fill([0, 0, 0]) },
      { layer: 'water', x: 28, y: 60, rows: [...Array(3).fill([WATER, WATER, WATER]), ...FALL, ...Array(2).fill([WATER, WATER, WATER])] },
    ],
    add: [{ type: 'waterfall', name: 'Route10Waterfall', x: 28, y: 63, w: 3, h: 3 }],
  } }),
  pokemonTower: () => ({
    KantoPokemonTowerF1: { add: [ghost('PokemonTowerF1Ghost1', 17, 9), ghost('PokemonTowerF1Ghost2', 18, 8), ghost('PokemonTowerF1Ghost3', 18, 10)] },
    KantoPokemonTowerF6: { objects: drop('PokemonTowerF6Ghost1', 'PokemonTowerF6Ghost2') },
  }),
  route12Boulders: () => ({ KantoRoute12: { add: [
    boulder('Route12LavenderBoulder1', 11, 4), boulder('Route12LavenderBoulder2', 12, 4),
    boulder('Route12Route11Boulder1', 4, 69), boulder('Route12Route11Boulder2', 4, 70), boulder('Route12Route11Boulder3', 4, 71),
    boulder('Route12Route13Boulder1', 14, 95), boulder('Route12Route13Boulder2', 15, 95),
  ] } }),
  route12Rocks: () => ({ KantoRoute12: { tiles: [{ layer: 'ground', x: 16, y: 70, rows: [[BOULDER, BOULDER, BOULDER]] }] } }),
  // A gap in the fence between the path over the hedges and the gate's side.
  route16Rock: () => ({ KantoRoute16: {
    tiles: [{ layer: 'ground', x: 41, y: 31, rows: [[FENCE.middle, 0], [null, 0, FENCE.left]] }],
    add: [rock('Route16Rock', 42, 32)],
  } }),
  saffronRockets: how => ({ KantoSaffronCity: { objects: drop('SaffronCityRocketM6Moves', ...(how === 'gone' ? ROCKETS : ['SaffronCityRocketM6'])) } }),
  elevators: how => panels(how === 'locked'
    ? { 'needs-item': 'lift_key', 'text-locked': 'It appears to need a key.' }
    : { disabled: true }),
  martKeys: () => Object.fromEntries(MART_KEYS.map(({ item, name, place, x, y }) => [place, {
    add: [{ type: 'item', name: name.replaceAll(' ', ''), x, y, props: { item } }],
  }])),
  route23Trees: () => ({ KantoRoute23: { add: [32, 33, 34].map((x, i) => tree(`Route23CutTree${i + 1}`, x, 65)) } }),
  // Out from under the bridge.
  route23Waterfall: () => ({ KantoRoute23: {
    tiles: [
      { layer: 'ground', x: 27, y: 97, rows: Array(3).fill([0, 0, 0]) },
      { layer: 'water', x: 27, y: 97, rows: FALL },
    ],
    add: [{ type: 'waterfall', name: 'Route23Waterfall', x: 27, y: 97, w: 3, h: 3 }],
  } }),
  victoryRoadRocks: () => ({
    KantoVictoryRoadF1: { add: [rock('VictoryRoadF1Rock1', 40, 27), rock('VictoryRoadF1Rock2', 39, 28)] },
    KantoVictoryRoadF2: { add: [
      rock('VictoryRoadF2Rock1', 22, 30), rock('VictoryRoadF2Rock2', 23, 31),
      rock('VictoryRoadF2Rock3', 34, 30), rock('VictoryRoadF2Rock4', 35, 31),
    ] },
    KantoVictoryRoadF3: { add: [rock('VictoryRoadF3Rock1', 27, 18), rock('VictoryRoadF3Rock2', 26, 19)] },
  }),
  viridianGym: n => ({ KantoViridianCity: { objects: [n === 0
    ? { name: 'ViridianGymDoorLocked', drop: true }
    : { name: 'ViridianGymDoorLocked', props: { only_if: fewerBadges(n) } }] } }),
  route22Gate: n => ({ KantoRoute22NorthEntrance: {
    objects: badgeGuard('Route22NorthEntranceBoulderBadgeGuard', ['Route22NorthEntranceBoulderBadgeGuardTrigger0'], n),
  } }),
  route23Guards: n => ({ KantoRoute23: { objects: [
    ...badgeGuard(...FIRST_GUARD, n),
    ...drop(...Object.entries(OTHER_GUARDS).flatMap(([badge, at]) => [`Route23${badge}BadgeGuard`, ...at.map(i => `Route23${badge}BadgeGuardTrigger${i}`)])),
  ] } }),
  eliteFour: n => ({ KantoIndigoPlateauPokemonCenterF1: { add: [{
    type: 'trigger', name: 'EliteFourBadgeCheck', x: 4, y: 2,
    props: {
      trigger: 'enter', only_if: fewerBadges(n),
      script: script(say(`To face the ELITE FOUR, you need\n${needed(n)} or more.`), ['knockback', { direction: 'down', target: 'player', tiles: 1 }]),
    },
  }] } }),
  ceruleanCave: how => ({ KantoCeruleanCity: { objects: [how === 0 ? { name: 'CeruleanCityCooltrainerM', drop: true } : {
    name: 'CeruleanCityCooltrainerM',
    props: how === 'champion' ? {
      only_if: onlyIf('defeated_rival_champion', 'eq', 'false'),
      text: 'This is CERULEAN CAVE.\n\nHorribly strong POK{e}MON live inside\nthere.\n\nOnly the POK{e}MON LEAGUE CHAMPION\nis allowed inside.',
    } : {
      only_if: fewerBadges(how),
      text: `This is CERULEAN CAVE.\n\nHorribly strong POK{e}MON live inside\nthere.\n\nOnly TRAINERS with ${needed(how)}\nor more are allowed inside.`,
    },
  }] } }),
  darkViridianForest: () => dark('KantoViridianForest'),
  darkMtMoon: () => dark('KantoMtMoonF1', 'KantoMtMoonBF1', 'KantoMtMoonBF2'),
  darkDiglettsCave: () => dark('KantoDiglettsCaveNorthEntrance', 'KantoDiglettsCaveBF1', 'KantoDiglettsCaveSouthEntrance'),
  darkRockTunnel: () => canSee(true, 'KantoRockTunnelF1', 'KantoRockTunnelBF1'),   // dark in the game
  darkVictoryRoad: () => dark('KantoVictoryRoadF1', 'KantoVictoryRoadF2', 'KantoVictoryRoadF3'),
};

/**
 * @param {object} values - the rules that aren't as the game has them, by key
 * @returns {Object<string, Array<object>>} map key → the changes to make to it, in order
 */
export function changes(values) {
  const out = {};
  for (const [key, value] of Object.entries(values)) {
    for (const [map, change] of Object.entries(CHANGES[key]?.(value) ?? {})) (out[map] ??= []).push(change);
  }
  return out;
}

export default { list, changes };
