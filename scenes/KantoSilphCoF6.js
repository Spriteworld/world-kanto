import { GameMap } from '@Objects';
import KantoSilphCoF6Map from '../maps/silph_co_floor6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF6',
      map: KantoSilphCoF6Map,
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
