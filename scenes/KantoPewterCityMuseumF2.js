import { GameMap } from '@Objects';
import KantoPewterCityMuseumF2Map from '../maps/pewter_city_museum_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPewterCityMuseumF2',
      map: KantoPewterCityMuseumF2Map,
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
