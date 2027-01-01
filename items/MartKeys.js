import { BaseItem } from '@spriteworld/data';
import { MART_KEYS } from '../martKeys.js';

/** The key of each mart (martKeys.js), as items.js registers items. */
export default MART_KEYS.map(({ item, name, town }) => ({
  cls: class MartKey extends BaseItem {
    constructor() {
      super({ id: item, name, category: 'key', description: `Opens the door of ${town}'s mart.` });
    }
  },
}));
