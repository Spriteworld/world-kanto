import { GameMap } from '@Objects';
import KantoRoute12NorthEntranceF1Map from '../maps/route12_north_entrance_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute12NorthEntranceF1',
      map: KantoRoute12NorthEntranceF1Map,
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
