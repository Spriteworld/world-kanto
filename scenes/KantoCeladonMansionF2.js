import { GameMap } from '@Objects';
import KantoCeladonMansionF2Map from '../maps/celadon_mansion_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonMansionF2',
      map: KantoCeladonMansionF2Map,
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
