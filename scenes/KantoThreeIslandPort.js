import { GameMap } from '@Objects';
import KantoThreeIslandPortMap from '../maps/three_island_port.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoThreeIslandPort',
      map: KantoThreeIslandPortMap,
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
