import { GameMap } from '@Objects';
import KantoSSAnneBF1Room4Map from '../maps/ssanne_bf1_room4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Room4',
      map: KantoSSAnneBF1Room4Map,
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
