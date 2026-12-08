import { GameMap } from '@Objects';
import KantoSSAnneF1Room3Map from '../maps/ssanne_f1_room3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room3',
      map: KantoSSAnneF1Room3Map,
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
