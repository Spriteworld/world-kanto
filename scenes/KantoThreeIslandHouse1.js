import { GameMap } from '@Objects';
import KantoThreeIslandHouse1Map from '../maps/three_island_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoThreeIslandHouse1',
      map: KantoThreeIslandHouse1Map,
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
