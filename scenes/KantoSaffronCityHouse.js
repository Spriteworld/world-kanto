import { GameMap } from '@Objects';
import KantoSaffronCityHouseMap from '../maps/saffron_city_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityHouse',
      map: KantoSaffronCityHouseMap,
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
