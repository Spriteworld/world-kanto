import { GameMap } from '@Objects';
import KantoSevenIslandHouseRoom2Map from '../maps/seven_island_house_room2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSevenIslandHouseRoom2',
      map: KantoSevenIslandHouseRoom2Map,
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
