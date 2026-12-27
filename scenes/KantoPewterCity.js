import { GameMap } from '@Objects';
import KantoPewterCityMap from '../maps/pewter_city.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPewterCity',
      map: KantoPewterCityMap,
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
