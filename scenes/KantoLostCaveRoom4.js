import { GameMap } from '@Objects';
import KantoLostCaveRoom4Map from '../maps/lost_cave_room4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom4',
      map: KantoLostCaveRoom4Map,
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
