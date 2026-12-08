import { BaseItem } from '@spriteworld/pokemon-data';

export default class OaksParcel extends BaseItem {
  constructor() {
    super({
      id: 'oaks_parcel',
      name: "Oak's Parcel",
      category: 'key',
      description: "A parcel to be delivered to Prof. Oak from the Viridian City Pokémon Mart.",
      aliases: ['Oaks Parcel'],
    });
  }
}
