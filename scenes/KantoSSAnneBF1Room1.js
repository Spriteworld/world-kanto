import { GameMap } from '@Objects';
import KantoSSAnneBF1Room1Map from '../maps/ssanne_bf1_room1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Room1',
      map: KantoSSAnneBF1Room1Map,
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
