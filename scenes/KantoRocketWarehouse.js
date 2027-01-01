import { GameMap } from '@Objects';
import KantoRocketWarehouseMap from '../maps/rocket_warehouse.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketWarehouse',
      map: KantoRocketWarehouseMap,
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
