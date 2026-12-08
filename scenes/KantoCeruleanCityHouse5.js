import { GameMap } from '@Objects';
import KantoCeruleanCityHouse5Map from '../maps/cerulean_city_house5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCityHouse5',
      map: KantoCeruleanCityHouse5Map,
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
