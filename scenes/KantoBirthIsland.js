import { GameMap } from '@Objects';
import KantoBirthIslandMap from '../maps/birth_island.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoBirthIsland',
      map: KantoBirthIslandMap,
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
