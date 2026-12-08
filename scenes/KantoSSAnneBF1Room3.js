import { GameMap } from '@Objects';
import KantoSSAnneBF1Room3Map from '../maps/ssanne_bf1_room3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Room3',
      map: KantoSSAnneBF1Room3Map,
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
