import { GameMap } from '@Objects';
import KantoSevenIslandMap from '../maps/seven_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSevenIsland',
      map: KantoSevenIslandMap,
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
