import { GameMap } from '@Objects';
import KantoRoute22NorthEntranceMap from '../maps/route22_north_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute22NorthEntrance',
      map: KantoRoute22NorthEntranceMap,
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
