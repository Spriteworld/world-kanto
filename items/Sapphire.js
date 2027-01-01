import { BaseItem } from '@spriteworld/data';

export default class Sapphire extends BaseItem {
  constructor() {
    super({
      id: 'sapphire',
      name: 'Sapphire',
      category: 'key',
      description: 'An exquisitely beautiful gem that has a blue glow. It symbolizes honesty.',
    });
  }
}
