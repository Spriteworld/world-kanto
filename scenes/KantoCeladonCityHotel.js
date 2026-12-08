import { GameMap } from '@Objects';
import KantoCeladonCityHotelMap from '../maps/celadon_city_hotel.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityHotel',
      map: KantoCeladonCityHotelMap,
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
