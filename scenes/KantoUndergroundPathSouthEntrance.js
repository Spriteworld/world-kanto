import { GameMap } from '@Objects';
import KantoUndergroundPathSouthEntranceMap from '../maps/underground_path_south_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathSouthEntrance',
      map: KantoUndergroundPathSouthEntranceMap,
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
