import { GameMap } from '@Objects';
import KantoTwoIslandMap from '../maps/two_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTwoIsland',
      map: KantoTwoIslandMap,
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
