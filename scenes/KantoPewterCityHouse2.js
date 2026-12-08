import { GameMap } from '@Objects';
import KantoPewterCityHouse2Map from '../maps/pewter_city_house2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPewterCityHouse2',
      map: KantoPewterCityHouse2Map,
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
