import { GameMap } from '@Objects';
import KantoSSAnneBF1Room5Map from '../maps/ssanne_bf1_room5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Room5',
      map: KantoSSAnneBF1Room5Map,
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
