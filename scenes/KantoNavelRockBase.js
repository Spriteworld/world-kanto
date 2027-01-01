import { GameMap } from '@Objects';
import KantoNavelRockBaseMap from '../maps/navel_rock_base.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockBase',
      map: KantoNavelRockBaseMap,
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
