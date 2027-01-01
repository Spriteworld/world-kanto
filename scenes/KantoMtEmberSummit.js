import { GameMap } from '@Objects';
import KantoMtEmberSummitMap from '../maps/mt_ember_summit.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberSummit',
      map: KantoMtEmberSummitMap,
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
