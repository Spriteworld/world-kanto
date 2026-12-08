import { GameMap } from '@Objects';
import KantoMtMoonBF2Map from '../maps/mt_moon_bfloor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtMoonBF2',
      map: KantoMtMoonBF2Map,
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
