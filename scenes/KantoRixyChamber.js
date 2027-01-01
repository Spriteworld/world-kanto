import { GameMap } from '@Objects';
import KantoRixyChamberMap from '../maps/rixy_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRixyChamber',
      map: KantoRixyChamberMap,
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
