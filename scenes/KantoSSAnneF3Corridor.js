import { GameMap } from '@Objects';
import KantoSSAnneF3CorridorMap from '../maps/ssanne_f3_corridor.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF3Corridor',
      map: KantoSSAnneF3CorridorMap,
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
