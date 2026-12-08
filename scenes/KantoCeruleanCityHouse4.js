import { GameMap } from '@Objects';
import KantoCeruleanCityHouse4Map from '../maps/cerulean_city_house4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCityHouse4',
      map: KantoCeruleanCityHouse4Map,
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
