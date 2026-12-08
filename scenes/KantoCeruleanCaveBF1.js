import { GameMap } from '@Objects';
import KantoCeruleanCaveBF1Map from '../maps/cerulean_cave_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCaveBF1',
      map: KantoCeruleanCaveBF1Map,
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
