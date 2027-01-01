import { GameMap } from '@Objects';
import KantoCeladonMansionRoofMap from '../maps/celadon_mansion_roof.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonMansionRoof',
      map: KantoCeladonMansionRoofMap,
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
