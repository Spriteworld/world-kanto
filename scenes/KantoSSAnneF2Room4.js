import { GameMap } from '@Objects';
import KantoSSAnneF2Room4Map from '../maps/ssanne_f2_room4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Room4',
      map: KantoSSAnneF2Room4Map,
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
