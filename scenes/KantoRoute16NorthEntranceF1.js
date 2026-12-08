import { GameMap } from '@Objects';
import KantoRoute16NorthEntranceF1Map from '../maps/route16_north_entrance_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute16NorthEntranceF1',
      map: KantoRoute16NorthEntranceF1Map,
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
