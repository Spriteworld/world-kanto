import { GameMap } from '@Objects';
import KantoFuchsiaCityHouse2Map from '../maps/fuchsia_city_house2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCityHouse2',
      map: KantoFuchsiaCityHouse2Map,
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
