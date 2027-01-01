import { GameMap } from '@Objects';
import KantoLostCaveRoom10Map from '../maps/lost_cave_room10.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom10',
      map: KantoLostCaveRoom10Map,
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
