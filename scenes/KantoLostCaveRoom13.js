import { GameMap } from '@Objects';
import KantoLostCaveRoom13Map from '../maps/lost_cave_room13.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom13',
      map: KantoLostCaveRoom13Map,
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
