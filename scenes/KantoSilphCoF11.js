import { GameMap } from '@Objects';
import KantoSilphCoF11Map from '../maps/silph_co_floor11.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF11',
      map: KantoSilphCoF11Map,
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
