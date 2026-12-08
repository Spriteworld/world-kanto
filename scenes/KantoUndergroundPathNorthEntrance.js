import { GameMap } from '@Objects';
import KantoUndergroundPathNorthEntranceMap from '../maps/underground_path_north_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathNorthEntrance',
      map: KantoUndergroundPathNorthEntranceMap,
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
