import { GameMap } from '@Objects';
import KantoCeruleanCityHouse3Map from '../maps/cerulean_city_house3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCityHouse3',
      map: KantoCeruleanCityHouse3Map,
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
