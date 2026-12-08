import { GameMap } from '@Objects';
import KantoDiglettsCaveBF1Map from '../maps/digletts_cave_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDiglettsCaveBF1',
      map: KantoDiglettsCaveBF1Map,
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
