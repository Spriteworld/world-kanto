import { GameMap } from '@Objects';
import KantoSSAnneBF1Room2Map from '../maps/ssanne_bf1_room2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Room2',
      map: KantoSSAnneBF1Room2Map,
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
