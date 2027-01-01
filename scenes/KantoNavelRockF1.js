import { GameMap } from '@Objects';
import KantoNavelRockF1Map from '../maps/navel_rock_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockF1',
      map: KantoNavelRockF1Map,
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
