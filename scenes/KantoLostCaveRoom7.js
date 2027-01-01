import { GameMap } from '@Objects';
import KantoLostCaveRoom7Map from '../maps/lost_cave_room7.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom7',
      map: KantoLostCaveRoom7Map,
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
