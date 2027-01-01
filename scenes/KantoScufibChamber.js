import { GameMap } from '@Objects';
import KantoScufibChamberMap from '../maps/scufib_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoScufibChamber',
      map: KantoScufibChamberMap,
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
