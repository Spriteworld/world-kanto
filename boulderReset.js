/**
 * Boulder puzzles start again when the player is back outside, as FRLG's Route20_OnTransition and Route23_OnTransition
 * do. Seafoam's boulders stay down once both of a floor's have stopped the current they fall into.
 */

/** The boulders that end up in B3F's water; the last two are the ones that stop its current. */
const TO_B3F = [
  'seafoam_1f_boulder_1_fell', 'seafoam_1f_boulder_2_fell',
  'seafoam_b1f_boulder_1_fell', 'seafoam_b1f_boulder_2_fell',
  'seafoam_b2f_boulder_1_fell', 'seafoam_b2f_boulder_2_fell',
];
const B3F_STOPPED = TO_B3F.slice(-2);

/** B3F's own boulders, which stop B4F's current. */
const TO_B4F = ['seafoam_b3f_boulder_1_fell', 'seafoam_b3f_boulder_2_fell'];

const VICTORY_ROAD = [
  'victory_road_1f_switch', 'victory_road_2f_switch_1', 'victory_road_2f_switch_2', 'victory_road_3f_switch',
  'victory_road_3f_boulder_fell',
];

/**
 * The flags to clear on arriving outside.
 * @param {Object<string, boolean>} flags - the game flags
 * @returns {Object<string, boolean>} overrides for `game/PATCH_FLAGS`; empty when nothing is set
 */
export default function boulderReset(flags) {
  const stopped = (list) => list.every(f => flags[f]);
  const reset = [
    ...(stopped(B3F_STOPPED) ? [] : TO_B3F),
    ...(stopped(TO_B4F) ? [] : TO_B4F),
    ...VICTORY_ROAD,
  ];
  return Object.fromEntries(reset.filter(f => flags[f]).map(f => [f, false]));
}
