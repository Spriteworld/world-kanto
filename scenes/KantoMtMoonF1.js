import { GameMap } from '@Objects';
import KantoMtMoonF1Map from '../maps/mt_moon_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtMoonF1',
      map: KantoMtMoonF1Map,
      inside: true,
      stretchEdges: true, // its scenery is made by hand, with no border that repeats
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
