import { GameMap } from '@Objects';
import KantoPatternBushMap from '../maps/pattern_bush.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPatternBush',
      map: KantoPatternBushMap,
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
