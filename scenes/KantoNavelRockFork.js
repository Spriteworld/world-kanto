import { GameMap } from '@Objects';
import KantoNavelRockForkMap from '../maps/navel_rock_fork.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockFork',
      map: KantoNavelRockForkMap,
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
