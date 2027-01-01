import { GameMap } from '@Objects';
import KantoNavelRockSummitMap from '../maps/navel_rock_summit.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoNavelRockSummit',
      map: KantoNavelRockSummitMap,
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
