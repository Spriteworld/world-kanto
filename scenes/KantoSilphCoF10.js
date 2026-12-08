import { GameMap } from '@Objects';
import KantoSilphCoF10Map from '../maps/silph_co_floor10.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF10',
      map: KantoSilphCoF10Map,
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
