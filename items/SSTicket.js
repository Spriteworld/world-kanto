import { BaseItem } from '@spriteworld/pokemon-data';

export default class SSTicket extends BaseItem {
  constructor() {
    super({
      id: 'ss_ticket',
      name: 'S.S. Ticket',
      category: 'key',
      aliases: ['SS Ticket', 'SSTicket'],
      description: 'A ticket for the S.S. Anne luxury liner.',
    });
  }
}
