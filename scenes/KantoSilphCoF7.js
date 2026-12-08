import { GameMap } from '@Objects';
import KantoSilphCoF7Map from '../maps/silph_co_floor7.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF7',
      map: KantoSilphCoF7Map,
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
