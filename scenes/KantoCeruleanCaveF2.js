import { GameMap } from '@Objects';
import KantoCeruleanCaveF2Map from '../maps/cerulean_cave_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCaveF2',
      map: KantoCeruleanCaveF2Map,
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
