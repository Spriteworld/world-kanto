import { GameMap } from '@Objects';
import KantoSSAnneF1Room1Map from '../maps/ssanne_f1_room1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room1',
      map: KantoSSAnneF1Room1Map,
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
