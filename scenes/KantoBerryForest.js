import { GameMap } from '@Objects';
import KantoBerryForestMap from '../maps/berry_forest.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoBerryForest',
      map: KantoBerryForestMap,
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
