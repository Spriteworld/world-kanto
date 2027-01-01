import { GameMap } from '@Objects';
import KantoNavelRockPath1Map from '../maps/navel_rock_path1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockPath1',
      map: KantoNavelRockPath1Map,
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
