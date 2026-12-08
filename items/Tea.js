import { BaseItem } from '@spriteworld/pokemon-data';

export default class Tea extends BaseItem {
  constructor() {
    super({
      id: 'tea',
      name: 'Tea',
      category: 'key',
      description: 'A drink that can be given to the thirsty Saffron gate guards.',
    });
  }
}
