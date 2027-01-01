import { GameMap } from '@Objects';
import KantoSevenIslandHouseRoom1Map from '../maps/seven_island_house_room1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSevenIslandHouseRoom1',
      map: KantoSevenIslandHouseRoom1Map,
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
