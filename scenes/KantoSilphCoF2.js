import { GameMap } from '@Objects';
import KantoSilphCoF2Map from '../maps/silph_co_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF2',
      map: KantoSilphCoF2Map,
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
