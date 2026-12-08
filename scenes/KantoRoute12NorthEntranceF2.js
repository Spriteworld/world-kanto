import { GameMap } from '@Objects';
import KantoRoute12NorthEntranceF2Map from '../maps/route12_north_entrance_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute12NorthEntranceF2',
      map: KantoRoute12NorthEntranceF2Map,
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
