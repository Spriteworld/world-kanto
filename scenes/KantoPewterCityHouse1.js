import { GameMap } from '@Objects';
import KantoPewterCityHouse1Map from '../maps/pewter_city_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPewterCityHouse1',
      map: KantoPewterCityHouse1Map,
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
