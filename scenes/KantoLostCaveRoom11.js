import { GameMap } from '@Objects';
import KantoLostCaveRoom11Map from '../maps/lost_cave_room11.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom11',
      map: KantoLostCaveRoom11Map,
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
