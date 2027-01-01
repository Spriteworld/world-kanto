import { GameMap } from '@Objects';
import KantoDottedHoleBF3Map from '../maps/dotted_hole_bfloor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleBF3',
      map: KantoDottedHoleBF3Map,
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
