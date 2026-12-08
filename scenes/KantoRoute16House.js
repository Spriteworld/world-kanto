import { GameMap } from '@Objects';
import KantoRoute16HouseMap from '../maps/route16_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute16House',
      map: KantoRoute16HouseMap,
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
