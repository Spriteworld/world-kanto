import { GameMap } from '@Objects';
import KantoDottedHoleBF2Map from '../maps/dotted_hole_bfloor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleBF2',
      map: KantoDottedHoleBF2Map,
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
