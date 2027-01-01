import { GameMap } from '@Objects';
import KantoDilfordChamberMap from '../maps/dilford_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDilfordChamber',
      map: KantoDilfordChamberMap,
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
