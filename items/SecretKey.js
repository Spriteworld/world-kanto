import { BaseItem } from '@spriteworld/pokemon-data';

export default class SecretKey extends BaseItem {
  constructor() {
    super({
      id: 'secret_key',
      name: 'Secret Key',
      category: 'key',
      description: 'The key to the Cinnabar Island Gym\'s entrance.',
    });
  }
}
