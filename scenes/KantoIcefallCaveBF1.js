import { GameMap } from '@Objects';
import KantoIcefallCaveBF1Map from '../maps/icefall_cave_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoIcefallCaveBF1',
      map: KantoIcefallCaveBF1Map,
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
