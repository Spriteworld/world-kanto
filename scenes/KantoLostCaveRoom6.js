import { GameMap } from '@Objects';
import KantoLostCaveRoom6Map from '../maps/lost_cave_room6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom6',
      map: KantoLostCaveRoom6Map,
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
