import { GameMap } from '@Objects';
import KantoLostCaveRoom5Map from '../maps/lost_cave_room5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom5',
      map: KantoLostCaveRoom5Map,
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
