import { GameMap } from '@Objects';
import KantoRoute7EastEntranceMap from '../maps/route7_east_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute7EastEntrance',
      map: KantoRoute7EastEntranceMap,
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
