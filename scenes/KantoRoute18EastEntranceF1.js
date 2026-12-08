import { GameMap } from '@Objects';
import KantoRoute18EastEntranceF1Map from '../maps/route18_east_entrance_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute18EastEntranceF1',
      map: KantoRoute18EastEntranceF1Map,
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
