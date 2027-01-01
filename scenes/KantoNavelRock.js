import { GameMap } from '@Objects';
import KantoNavelRockMap from '../maps/navel_rock.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRock',
      map: KantoNavelRockMap,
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
