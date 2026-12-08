import { GameMap } from '@Objects';
import KantoSSAnneF1Room2Map from '../maps/ssanne_f1_room2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room2',
      map: KantoSSAnneF1Room2Map,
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
