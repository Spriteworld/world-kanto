import { GameMap } from '@Objects';
import KantoMoneanChamberMap from '../maps/monean_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMoneanChamber',
      map: KantoMoneanChamberMap,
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
