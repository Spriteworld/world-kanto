import { GameMap } from '@Objects';
import KantoFiveIsleMeadowMap from '../maps/five_isle_meadow.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFiveIsleMeadow',
      map: KantoFiveIsleMeadowMap,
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
