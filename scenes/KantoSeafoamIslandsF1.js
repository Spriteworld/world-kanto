import { GameMap } from '@Objects';
import KantoSeafoamIslandsF1Map from '../maps/seafoam_islands_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeafoamIslandsF1',
      map: KantoSeafoamIslandsF1Map,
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
