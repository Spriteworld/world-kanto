import { GameMap } from '@Objects';
import KantoGreenPathMap from '../maps/green_path.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoGreenPath',
      map: KantoGreenPathMap,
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
