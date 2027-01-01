import { GameMap } from '@Objects';
import KantoLostCaveRoom9Map from '../maps/lost_cave_room9.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom9',
      map: KantoLostCaveRoom9Map,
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
