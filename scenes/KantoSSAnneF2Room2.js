import { GameMap } from '@Objects';
import KantoSSAnneF2Room2Map from '../maps/ssanne_f2_room2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room2',
      map: KantoSSAnneF2Room2Map,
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
