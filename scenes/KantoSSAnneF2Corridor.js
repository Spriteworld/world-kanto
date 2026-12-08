import { GameMap } from '@Objects';
import KantoSSAnneF2CorridorMap from '../maps/ssanne_f2_corridor.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneF2Corridor',
      map: KantoSSAnneF2CorridorMap,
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
