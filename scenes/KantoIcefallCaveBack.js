import { GameMap } from '@Objects';
import KantoIcefallCaveBackMap from '../maps/icefall_cave_back.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoIcefallCaveBack',
      map: KantoIcefallCaveBackMap,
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
