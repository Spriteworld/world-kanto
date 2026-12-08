import { GameMap } from '@Objects';
import KantoRoute11EastEntranceF1Map from '../maps/route11_east_entrance_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute11EastEntranceF1',
      map: KantoRoute11EastEntranceF1Map,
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
