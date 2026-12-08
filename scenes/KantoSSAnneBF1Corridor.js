import { GameMap } from '@Objects';
import KantoSSAnneBF1CorridorMap from '../maps/ssanne_bf1_corridor.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneBF1Corridor',
      map: KantoSSAnneBF1CorridorMap,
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
