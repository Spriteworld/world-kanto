import { GameMap } from '@Objects';
import KantoSilphCoF8Map from '../maps/silph_co_floor8.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF8',
      map: KantoSilphCoF8Map,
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
