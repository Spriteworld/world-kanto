import { BaseItem } from '@spriteworld/pokemon-data';

export default class LiftKey extends BaseItem {
  constructor() {
    super({
      id: 'lift_key',
      name: 'Lift Key',
      category: 'key',
      description: 'A key that operates the elevator in the Team Rocket Hideout.',
    });
  }
}
