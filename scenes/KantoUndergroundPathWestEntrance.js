import { GameMap } from '@Objects';
import KantoUndergroundPathWestEntranceMap from '../maps/underground_path_west_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathWestEntrance',
      map: KantoUndergroundPathWestEntranceMap,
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
