import classic from '@Data/gameDefs/classic.js';
import modern from '@Data/gameDefs/modern.js';
import nuzlocke from '@Data/gameDefs/nuzlocke.js';
import hardcore from '@Data/gameDefs/hardcore.js';
import randomizer from '@Data/gameDefs/randomizer.js';
import kanto from './gameDef.js';

/**
 * Kanto's presets: its definition with each of the game's rule sets (character's src/data/gameDefs/, docs/Presets.md).
 * Saves and settings codes know them by `id`, so those never change.
 */
const preset = (id, name, rules) => ({ ...kanto, ...rules, id, name });

export default {
  classic: preset('classic', 'Kanto Classic', classic),
  modern: preset('modern', 'Kanto Modern', modern),
  nuzlocke: preset('nuzlocke', 'Kanto Nuzlocke', nuzlocke),
  hardcore: preset('hardcore', 'Kanto Hardcore', hardcore),
  // Not on New Game's Preset row: old saves have its id.
  randomizer: preset('randomizer', 'Kanto Randomizer', randomizer),
};
