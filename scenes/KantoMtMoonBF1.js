import { GameMap } from '@Objects';
import KantoMtMoonBF1Map from '../maps/mt_moon_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtMoonBF1',
      map: KantoMtMoonBF1Map,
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
