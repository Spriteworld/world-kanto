import { GameMap } from '@Objects';
import KantoCeladonMansionF3Map from '../maps/celadon_mansion_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonMansionF3',
      map: KantoCeladonMansionF3Map,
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
