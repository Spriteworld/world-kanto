import { GameMap } from '@Objects';
import KantoSSAnneF2CabinMap from '../maps/ssanne_f2_cabin.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Cabin',
      map: KantoSSAnneF2CabinMap,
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
