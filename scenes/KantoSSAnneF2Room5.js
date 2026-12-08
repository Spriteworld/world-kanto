import { GameMap } from '@Objects';
import KantoSSAnneF2Room5Map from '../maps/ssanne_f2_room5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room5',
      map: KantoSSAnneF2Room5Map,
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
