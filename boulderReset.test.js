import boulderReset from './boulderReset.js';

const down = (...names) => Object.fromEntries(names.map(n => [n, true]));

test('nothing to reset, no overrides', () => expect(boulderReset({ has_surf: true })).toEqual({}));

test('Victory Road always starts again', () => {
  expect(boulderReset(down('victory_road_1f_switch', 'victory_road_3f_boulder_fell')))
    .toEqual({ victory_road_1f_switch: false, victory_road_3f_boulder_fell: false });
});

test('one Seafoam boulder down: it is back at the top', () => {
  expect(boulderReset(down('seafoam_1f_boulder_1_fell', 'seafoam_b2f_boulder_1_fell')))
    .toEqual({ seafoam_1f_boulder_1_fell: false, seafoam_b2f_boulder_1_fell: false });
});

test('a stopped current stays stopped, floor by floor', () => {
  const b3f = down('seafoam_1f_boulder_1_fell', 'seafoam_1f_boulder_2_fell', 'seafoam_b1f_boulder_1_fell',
    'seafoam_b1f_boulder_2_fell', 'seafoam_b2f_boulder_1_fell', 'seafoam_b2f_boulder_2_fell');
  expect(boulderReset({ ...b3f, seafoam_b3f_boulder_1_fell: true })).toEqual({ seafoam_b3f_boulder_1_fell: false });
  expect(boulderReset({ ...b3f, ...down('seafoam_b3f_boulder_1_fell', 'seafoam_b3f_boulder_2_fell') })).toEqual({});
});
