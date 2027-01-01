import { GameMap } from '@Objects';
import KantoFourIslandLoreleisHouseMap from '../maps/four_island_loreleis_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFourIslandLoreleisHouse',
      map: KantoFourIslandLoreleisHouseMap,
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
