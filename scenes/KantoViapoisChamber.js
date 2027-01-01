import { GameMap } from '@Objects';
import KantoViapoisChamberMap from '../maps/viapois_chamber.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoViapoisChamber',
      map: KantoViapoisChamberMap,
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
