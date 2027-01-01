import { GameMap } from '@Objects';
import KantoLostCaveEntranceMap from '../maps/lost_cave_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLostCaveEntrance',
      map: KantoLostCaveEntranceMap,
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
