import kanto from './gameDef.js';
import presets from './presets.js';
import rules from './roadblocks.js';
import fly from './debugSaves/fly.js';

/**
 * What the title screen needs of Kanto before its maps are loaded (character's src/worlds/starts.js, docs/worlds.md
 * "start.js"). No heavy imports here.
 */
export default {
  id: 'kanto',
  gameDefs: [kanto, ...Object.values(presets)],

  // New Game's Preset row, the one it starts on first.
  presets: {
    modern: 'The newest games\' battle rules, FAIRY types, and less fuss getting about.',
    classic: 'As near to FIRERED as it gets: its battle rules, no FAIRY type, no extras.',
    nuzlocke: 'One catch an area, fainting is for good, and levels stop at the next GYM LEADER\'s.',
    hardcore: 'Stronger TRAINERS, no healing in battle, fainting is for good, and the rules are locked.',
  },
  // Games and settings codes from before the presets: what they were, and the preset they are shown as.
  beforePresets: { game: 'kanto', randomizer: 'randomizer', shownAs: 'classic' },

  rules,
  debugSaves: { fly },
};
