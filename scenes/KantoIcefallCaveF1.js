import { GameMap } from '@Objects';
import KantoIcefallCaveF1Map from '../maps/icefall_cave_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoIcefallCaveF1',
      map: KantoIcefallCaveF1Map,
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
