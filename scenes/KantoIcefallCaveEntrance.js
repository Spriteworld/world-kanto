import { GameMap } from '@Objects';
import KantoIcefallCaveEntranceMap from '../maps/icefall_cave_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoIcefallCaveEntrance',
      map: KantoIcefallCaveEntranceMap,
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
