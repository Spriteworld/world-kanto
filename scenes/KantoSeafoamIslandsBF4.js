import { GameMap } from '@Objects';
import KantoSeafoamIslandsBF4Map from '../maps/seafoam_islands_bfloor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeafoamIslandsBF4',
      map: KantoSeafoamIslandsBF4Map,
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
