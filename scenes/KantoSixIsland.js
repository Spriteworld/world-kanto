import { GameMap } from '@Objects';
import KantoSixIslandMap from '../maps/six_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSixIsland',
      map: KantoSixIslandMap,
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
