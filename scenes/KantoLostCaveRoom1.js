import { GameMap } from '@Objects';
import KantoLostCaveRoom1Map from '../maps/lost_cave_room1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom1',
      map: KantoLostCaveRoom1Map,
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
