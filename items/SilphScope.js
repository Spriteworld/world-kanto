import { BaseItem } from '@spriteworld/pokemon-data';

export default class SilphScope extends BaseItem {
  constructor() {
    super({
      id: 'silph_scope',
      name: 'Silph Scope',
      category: 'key',
      description: 'A special scope that makes invisible ghosts visible.',
    });
  }
}
