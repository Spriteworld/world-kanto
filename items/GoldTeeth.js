import { BaseItem } from '@spriteworld/pokemon-data';

export default class GoldTeeth extends BaseItem {
  constructor() {
    super({
      id: 'gold_teeth',
      name: 'Gold Teeth',
      category: 'key',
      description: 'A set of gold dentures lost by the Safari Zone Warden.',
    });
  }
}
