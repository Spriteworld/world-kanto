import { GameMap } from '@Objects';
import KantoFiveIslandMap from '../maps/five_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFiveIsland',
      map: KantoFiveIslandMap,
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
