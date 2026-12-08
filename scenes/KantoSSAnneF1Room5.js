import { GameMap } from '@Objects';
import KantoSSAnneF1Room5Map from '../maps/ssanne_f1_room5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room5',
      map: KantoSSAnneF1Room5Map,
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
