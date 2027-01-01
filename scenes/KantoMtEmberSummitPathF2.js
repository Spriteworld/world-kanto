import { GameMap } from '@Objects';
import KantoMtEmberSummitPathF2Map from '../maps/mt_ember_summit_path_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberSummitPathF2',
      map: KantoMtEmberSummitPathF2Map,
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
