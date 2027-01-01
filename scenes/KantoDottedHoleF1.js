import { GameMap } from '@Objects';
import KantoDottedHoleF1Map from '../maps/dotted_hole_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleF1',
      map: KantoDottedHoleF1Map,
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
