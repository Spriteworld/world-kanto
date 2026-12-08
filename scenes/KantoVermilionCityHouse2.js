import { GameMap } from '@Objects';
import KantoVermilionCityHouse2Map from '../maps/vermilion_city_house2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVermilionCityHouse2',
      map: KantoVermilionCityHouse2Map,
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
