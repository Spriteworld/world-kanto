import { GameMap } from '@Objects';
import KantoRoute15WestEntranceF1Map from '../maps/route15_west_entrance_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute15WestEntranceF1',
      map: KantoRoute15WestEntranceF1Map,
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
