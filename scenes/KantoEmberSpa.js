import { GameMap } from '@Objects';
import KantoEmberSpaMap from '../maps/ember_spa.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoEmberSpa',
      map: KantoEmberSpaMap,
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
