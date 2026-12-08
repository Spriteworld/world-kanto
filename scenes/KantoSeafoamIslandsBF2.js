import { GameMap } from '@Objects';
import KantoSeafoamIslandsBF2Map from '../maps/seafoam_islands_bfloor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeafoamIslandsBF2',
      map: KantoSeafoamIslandsBF2Map,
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
