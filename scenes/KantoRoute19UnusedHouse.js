import { GameMap } from '@Objects';
import KantoRoute19UnusedHouseMap from '../maps/route19_unused_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute19UnusedHouse',
      map: KantoRoute19UnusedHouseMap,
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
