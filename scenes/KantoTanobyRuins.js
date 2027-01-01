import { GameMap } from '@Objects';
import KantoTanobyRuinsMap from '../maps/tanoby_ruins.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTanobyRuins',
      map: KantoTanobyRuinsMap,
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
