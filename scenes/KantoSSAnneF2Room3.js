import { GameMap } from '@Objects';
import KantoSSAnneF2Room3Map from '../maps/ssanne_f2_room3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room3',
      map: KantoSSAnneF2Room3Map,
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
