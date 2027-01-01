import { BaseItem } from '@spriteworld/data';

export default class AuroraTicket extends BaseItem {
  constructor() {
    super({
      id: 'aurora_ticket',
      name: 'AuroraTicket',
      category: 'key',
      description: 'A ticket needed to board the ship to Birth Island. It glows beautifully.',
    });
  }
}
