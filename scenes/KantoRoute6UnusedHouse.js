import { GameMap } from '@Objects';
import KantoRoute6UnusedHouseMap from '../maps/route6_unused_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute6UnusedHouse',
      map: KantoRoute6UnusedHouseMap,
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
