import { GameMap } from '@Objects';
import KantoRoute16NorthEntranceF2Map from '../maps/route16_north_entrance_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute16NorthEntranceF2',
      map: KantoRoute16NorthEntranceF2Map,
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
