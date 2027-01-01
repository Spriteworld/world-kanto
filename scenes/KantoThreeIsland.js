import { GameMap } from '@Objects';
import KantoThreeIslandMap from '../maps/three_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoThreeIsland',
      map: KantoThreeIslandMap,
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
