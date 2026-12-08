import { GameMap } from '@Objects';
import KantoSilphCoF3Map from '../maps/silph_co_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoF3',
      map: KantoSilphCoF3Map,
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
