import { GameMap } from '@Objects';
import KantoTwoIslandJoyfulGameCornerMap from '../maps/two_island_joyful_game_corner.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTwoIslandJoyfulGameCorner',
      map: KantoTwoIslandJoyfulGameCornerMap,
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
