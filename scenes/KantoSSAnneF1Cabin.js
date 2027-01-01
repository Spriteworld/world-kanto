import { GameMap } from '@Objects';
import KantoSSAnneF1CabinMap from '../maps/ssanne_f1_cabin.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Cabin',
      map: KantoSSAnneF1CabinMap,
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
