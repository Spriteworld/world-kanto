import { GameMap } from '@Objects';
import KantoCapeBrinkMap from '../maps/cape_brink.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCapeBrink',
      map: KantoCapeBrinkMap,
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
