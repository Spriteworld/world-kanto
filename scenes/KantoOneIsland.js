import { GameMap } from '@Objects';
import KantoOneIslandMap from '../maps/one_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoOneIsland',
      map: KantoOneIslandMap,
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
