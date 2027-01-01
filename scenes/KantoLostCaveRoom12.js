import { GameMap } from '@Objects';
import KantoLostCaveRoom12Map from '../maps/lost_cave_room12.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveRoom12',
      map: KantoLostCaveRoom12Map,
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
