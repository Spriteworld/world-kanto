import { GameMap } from '@Objects';
import KantoRoute23UnusedHouseMap from '../maps/route23_unused_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute23UnusedHouse',
      map: KantoRoute23UnusedHouseMap,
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
