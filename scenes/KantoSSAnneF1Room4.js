import { GameMap } from '@Objects';
import KantoSSAnneF1Room4Map from '../maps/ssanne_f1_room4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Room4',
      map: KantoSSAnneF1Room4Map,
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
