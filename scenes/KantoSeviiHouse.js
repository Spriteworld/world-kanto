import { GameMap } from '@Objects';
import KantoSeviiHouseMap from '../maps/sevii_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeviiHouse',
      map: KantoSeviiHouseMap,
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
