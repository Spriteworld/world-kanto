import { GameMap } from '@Objects';
import KantoRoute18EastEntranceF2Map from '../maps/route18_east_entrance_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute18EastEntranceF2',
      map: KantoRoute18EastEntranceF2Map,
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
