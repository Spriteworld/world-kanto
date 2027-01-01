import { BaseItem } from '@spriteworld/data';

export default class TriPass extends BaseItem {
  constructor() {
    super({
      id: 'tri_pass',
      name: 'Tri-Pass',
      category: 'key',
      description: 'A pass for the ferries between One, Two and Three Island. It has a drawing of three islands.',
    });
  }
}
