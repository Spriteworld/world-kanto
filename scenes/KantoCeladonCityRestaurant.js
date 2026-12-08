import { GameMap } from '@Objects';
import KantoCeladonCityRestaurantMap from '../maps/celadon_city_restaurant.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityRestaurant',
      map: KantoCeladonCityRestaurantMap,
      inside: true,
      active: false,
      visible: false,
    });
  }

  preload() {
    this.preloadMap();
  }

  create() {
    this.loadMap();
    this.createCharacters();
  }

  update(time, delta) {
    this.updateCharacters(time, delta);
  }
}
