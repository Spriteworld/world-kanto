import { GameMap } from '@Objects';
import KantoCeruleanCaveF1Map from '../maps/cerulean_cave_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCaveF1',
      map: KantoCeruleanCaveF1Map,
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
