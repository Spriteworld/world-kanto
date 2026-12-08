import { GameMap } from '@Objects';
import KantoSSAnneF2Room1Map from '../maps/ssanne_f2_room1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room1',
      map: KantoSSAnneF2Room1Map,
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
