import { GameMap } from '@Objects';
import KantoLostCaveRoom8Map from '../maps/lost_cave_room8.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom8',
      map: KantoLostCaveRoom8Map,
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
