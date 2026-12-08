import { GameMap } from '@Objects';
import KantoSeafoamIslandsBF1Map from '../maps/seafoam_islands_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeafoamIslandsBF1',
      map: KantoSeafoamIslandsBF1Map,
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
