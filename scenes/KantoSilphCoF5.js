import { GameMap } from '@Objects';
import KantoSilphCoF5Map from '../maps/silph_co_floor5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF5',
      map: KantoSilphCoF5Map,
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
