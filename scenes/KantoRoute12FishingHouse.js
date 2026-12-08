import { GameMap } from '@Objects';
import KantoRoute12FishingHouseMap from '../maps/route12_fishing_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute12FishingHouse',
      map: KantoRoute12FishingHouseMap,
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
