import { GameMap } from '@Objects';
import KantoRoute15WestEntranceF2Map from '../maps/route15_west_entrance_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute15WestEntranceF2',
      map: KantoRoute15WestEntranceF2Map,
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
