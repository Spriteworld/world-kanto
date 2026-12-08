import { GameMap } from '@Objects';
import KantoRoute11EastEntranceF2Map from '../maps/route11_east_entrance_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute11EastEntranceF2',
      map: KantoRoute11EastEntranceF2Map,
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
