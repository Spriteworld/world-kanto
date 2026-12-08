import { GameMap } from '@Objects';
import KantoSeafoamIslandsBF3Map from '../maps/seafoam_islands_bfloor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeafoamIslandsBF3',
      map: KantoSeafoamIslandsBF3Map,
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
