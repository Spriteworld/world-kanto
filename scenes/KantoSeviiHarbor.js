import { GameMap } from '@Objects';
import KantoSeviiHarborMap from '../maps/sevii_harbor.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSeviiHarbor',
      map: KantoSeviiHarborMap,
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
