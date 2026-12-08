import { GAMES } from '@spriteworld/pokemon-data';

/**
 * Kanto's dex (gameDef `dex`; data DexSpec, see data/docs/Dex.md and docs/gameDef.md#dex).
 *
 * Plain data layered over the data package: `game` picks the base species data, `species` which species
 * the world has, `regional` the Pokédex order, and `pokemon` the world's changes per species — data,
 * evolutions, level-up learnset — keyed by species name or national id. Kanto is the plain FireRed data.
 *
 * Examples:
 *   pokemon: {
 *     EEVEE:   { evolutions: [{ method: 'LEVEL', value: 25, target: 'espeon' }] },   // replace evolutions
 *     KADABRA: { evolutions: [{ method: 'LEVEL', value: 37, target: 'alakazam' }] }, // trade → level
 *     PIKACHU: { types: ['ELECTRIC', 'STEEL'], baseStats: { attack: 70 }, learnsetAdd: [[26, 'Surf']] },
 *     MAGIKARP: { learnset: [[1, 'Splash'], [15, 'Tackle'], [20, 'Bubble']] },        // replace learnset
 *     10001: { copyOf: 'pikachu', name: 'voltmouse', displayName: 'Voltmouse', types: ['ELECTRIC', 'DARK'] },
 *   },
 */
export default {
  id:       'kanto',
  game:     GAMES.POKEMON_FIRE_RED,
  // Every species up to Gen 3, as FireRed's National Dex. 'game' = the Kanto dex (151), 'gen_1', [min, max] or a list.
  species:  'national',
  // Regional Pokédex order; species not listed follow by national id.
  regional: [],
  // Per-species changes (see above).
  pokemon:  {},
};
