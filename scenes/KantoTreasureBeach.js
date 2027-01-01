import { GameMap } from '@Objects';
import KantoTreasureBeachMap from '../maps/treasure_beach.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTreasureBeach',
      map: KantoTreasureBeachMap,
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
