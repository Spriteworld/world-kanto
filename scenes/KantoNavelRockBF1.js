import { GameMap } from '@Objects';
import KantoNavelRockBF1Map from '../maps/navel_rock_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockBF1',
      map: KantoNavelRockBF1Map,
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
