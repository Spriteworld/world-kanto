import { GameMap } from '@Objects';
import KantoDottedHoleBF4Map from '../maps/dotted_hole_bfloor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDottedHoleBF4',
      map: KantoDottedHoleBF4Map,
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
