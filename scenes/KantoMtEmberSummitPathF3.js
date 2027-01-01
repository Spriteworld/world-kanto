import { GameMap } from '@Objects';
import KantoMtEmberSummitPathF3Map from '../maps/mt_ember_summit_path_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberSummitPathF3',
      map: KantoMtEmberSummitPathF3Map,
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
