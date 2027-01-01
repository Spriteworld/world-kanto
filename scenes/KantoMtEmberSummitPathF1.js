import { GameMap } from '@Objects';
import KantoMtEmberSummitPathF1Map from '../maps/mt_ember_summit_path_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberSummitPathF1',
      map: KantoMtEmberSummitPathF1Map,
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
