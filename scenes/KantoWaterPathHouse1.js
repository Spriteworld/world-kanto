import { GameMap } from '@Objects';
import KantoWaterPathHouse1Map from '../maps/water_path_house1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoWaterPathHouse1',
      map: KantoWaterPathHouse1Map,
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
