import { GameMap } from '@Objects';
import KantoNavelRockPath2Map from '../maps/navel_rock_path2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockPath2',
      map: KantoNavelRockPath2Map,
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
