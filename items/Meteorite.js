import { BaseItem } from '@spriteworld/data';

export default class Meteorite extends BaseItem {
  constructor() {
    super({
      id: 'meteorite',
      name: 'Meteorite',
      category: 'key',
      description: 'A meteorite that fell from space onto Mt. Moon long ago. It is very lumpy and hard.',
    });
  }
}
