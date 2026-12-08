import { GameMap } from '@Objects';
import KantoRoute5SouthEntranceMap from '../maps/route5_south_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute5SouthEntrance',
      map: KantoRoute5SouthEntranceMap,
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
