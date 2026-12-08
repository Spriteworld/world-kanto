import { GameMap } from '@Objects';
import KantoSSAnneF1Room7Map from '../maps/ssanne_f1_room7.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room7',
      map: KantoSSAnneF1Room7Map,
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
