import { GameMap } from '@Objects';
import KantoRoute25SeaCottageMap from '../maps/route25_sea_cottage.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute25SeaCottage',
      map: KantoRoute25SeaCottageMap,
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
