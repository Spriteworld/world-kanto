import { GameMap } from '@Objects';
import KantoUndergroundPathEastEntranceMap from '../maps/underground_path_east_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathEastEntrance',
      map: KantoUndergroundPathEastEntranceMap,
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
