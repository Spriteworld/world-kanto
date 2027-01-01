import { GameMap } from '@Objects';
import KantoRuinValleyMap from '../maps/ruin_valley.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRuinValley',
      map: KantoRuinValleyMap,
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
