import { GameMap } from '@Objects';
import KantoFuchsiaCityHouse1Map from '../maps/fuchsia_city_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCityHouse1',
      map: KantoFuchsiaCityHouse1Map,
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
