import { GameMap } from '@Objects';
import KantoTanobyKeyMap from '../maps/tanoby_key.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTanobyKey',
      map: KantoTanobyKeyMap,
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
