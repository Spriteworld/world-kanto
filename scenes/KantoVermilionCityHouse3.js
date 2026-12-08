import { GameMap } from '@Objects';
import KantoVermilionCityHouse3Map from '../maps/vermilion_city_house3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVermilionCityHouse3',
      map: KantoVermilionCityHouse3Map,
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
