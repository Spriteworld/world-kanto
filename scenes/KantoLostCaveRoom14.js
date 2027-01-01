import { GameMap } from '@Objects';
import KantoLostCaveRoom14Map from '../maps/lost_cave_room14.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom14',
      map: KantoLostCaveRoom14Map,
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
