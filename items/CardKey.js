import { BaseItem } from '@spriteworld/pokemon-data';

export default class CardKey extends BaseItem {
  constructor() {
    super({
      id: 'card_key',
      name: 'Card Key',
      category: 'key',
      description: 'A card key that opens doors in the Silph Co. building.',
    });
  }
}
