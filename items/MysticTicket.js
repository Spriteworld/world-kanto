import { BaseItem } from '@spriteworld/data';

export default class MysticTicket extends BaseItem {
  constructor() {
    super({
      id: 'mystic_ticket',
      name: 'MysticTicket',
      category: 'key',
      description: 'A ticket needed to board the ship to Navel Rock. It glows with a mystic light.',
    });
  }
}
