import { GameMap } from '@Objects';
import KantoRoute8WestEntranceMap from '../maps/route8_west_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute8WestEntrance',
      map: KantoRoute8WestEntranceMap,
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
