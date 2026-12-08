import { GameMap } from '@Objects';
import KantoSilphCoF9Map from '../maps/silph_co_floor9.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF9',
      map: KantoSilphCoF9Map,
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
