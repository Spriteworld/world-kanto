import { GameMap } from '@Objects';
import KantoLostCaveRoom3Map from '../maps/lost_cave_room3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom3',
      map: KantoLostCaveRoom3Map,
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
