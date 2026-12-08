import { GameMap } from '@Objects';
import KantoSSAnneF1CorridorMap from '../maps/ssanne_f1_corridor.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF1Corridor',
      map: KantoSSAnneF1CorridorMap,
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
