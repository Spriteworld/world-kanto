import { GameMap } from '@Objects';
import KantoCeladonMansionF1Map from '../maps/celadon_mansion_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonMansionF1',
      map: KantoCeladonMansionF1Map,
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
