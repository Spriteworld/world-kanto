import { GameMap } from '@Objects';
import KantoSSAnneF1Room6Map from '../maps/ssanne_f1_room6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room6',
      map: KantoSSAnneF1Room6Map,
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
