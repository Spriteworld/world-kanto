import { GameMap } from '@Objects';
import KantoFuchsiaCityWardensHouseMap from '../maps/fuchsia_city_wardens_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCityWardensHouse',
      map: KantoFuchsiaCityWardensHouseMap,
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
