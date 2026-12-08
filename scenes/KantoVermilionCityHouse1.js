import { GameMap } from '@Objects';
import KantoVermilionCityHouse1Map from '../maps/vermilion_city_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVermilionCityHouse1',
      map: KantoVermilionCityHouse1Map,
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
