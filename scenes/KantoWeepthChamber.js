import { GameMap } from '@Objects';
import KantoWeepthChamberMap from '../maps/weepth_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoWeepthChamber',
      map: KantoWeepthChamberMap,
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
