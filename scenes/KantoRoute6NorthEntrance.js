import { GameMap } from '@Objects';
import KantoRoute6NorthEntranceMap from '../maps/route6_north_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute6NorthEntrance',
      map: KantoRoute6NorthEntranceMap,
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
