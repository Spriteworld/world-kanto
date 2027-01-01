import { GameMap } from '@Objects';
import KantoAlteringCaveMap from '../maps/altering_cave.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoAlteringCave',
      map: KantoAlteringCaveMap,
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
