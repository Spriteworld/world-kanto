import { GameMap } from '@Objects';
import KantoPowerPlantMap from '../maps/power_plant.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPowerPlant',
      map: KantoPowerPlantMap,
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
