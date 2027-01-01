import { BaseItem } from '@spriteworld/data';

export default class RainbowPass extends BaseItem {
  constructor() {
    super({
      id: 'rainbow_pass',
      name: 'Rainbow Pass',
      category: 'key',
      description: 'A pass for the ferries between Vermilion and the Sevii Islands. It has a drawing of a rainbow.',
    });
  }
}
