import { GameMap } from '@Objects';
import KantoOutcastIslandMap from '../maps/outcast_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoOutcastIsland',
      map: KantoOutcastIslandMap,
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
