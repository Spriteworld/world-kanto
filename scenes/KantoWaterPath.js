import { GameMap } from '@Objects';
import KantoWaterPathMap from '../maps/water_path.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoWaterPath',
      map: KantoWaterPathMap,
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
