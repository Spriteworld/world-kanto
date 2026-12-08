import { GameMap } from '@Objects';
import KantoCeruleanCityHouse2Map from '../maps/cerulean_city_house2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCityHouse2',
      map: KantoCeruleanCityHouse2Map,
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
