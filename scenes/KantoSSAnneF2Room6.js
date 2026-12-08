import { GameMap } from '@Objects';
import KantoSSAnneF2Room6Map from '../maps/ssanne_f2_room6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room6',
      map: KantoSSAnneF2Room6Map,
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
