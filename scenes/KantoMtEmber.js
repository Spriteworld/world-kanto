import { GameMap } from '@Objects';
import KantoMtEmberMap from '../maps/mt_ember.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmber',
      map: KantoMtEmberMap,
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
