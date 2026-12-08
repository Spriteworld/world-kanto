import { GameMap } from '@Objects';
import KantoPewterCityMuseumF1Map from '../maps/pewter_city_museum_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPewterCityMuseumF1',
      map: KantoPewterCityMuseumF1Map,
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
