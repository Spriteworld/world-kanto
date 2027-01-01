import { GameMap } from '@Objects';
import KantoLiptooChamberMap from '../maps/liptoo_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLiptooChamber',
      map: KantoLiptooChamberMap,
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
