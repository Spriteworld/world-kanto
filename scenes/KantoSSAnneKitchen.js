import { GameMap } from '@Objects';
import KantoSSAnneKitchenMap from '../maps/ssanne_kitchen.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSSAnneKitchen',
      map: KantoSSAnneKitchenMap,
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
