import { GameMap } from '@Objects';
import KantoFuchsiaCityHouse3Map from '../maps/fuchsia_city_house3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCityHouse3',
      map: KantoFuchsiaCityHouse3Map,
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
