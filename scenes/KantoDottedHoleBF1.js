import { GameMap } from '@Objects';
import KantoDottedHoleBF1Map from '../maps/dotted_hole_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleBF1',
      map: KantoDottedHoleBF1Map,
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
