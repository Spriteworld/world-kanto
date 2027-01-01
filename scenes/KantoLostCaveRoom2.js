import { GameMap } from '@Objects';
import KantoLostCaveRoom2Map from '../maps/lost_cave_room2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom2',
      map: KantoLostCaveRoom2Map,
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
