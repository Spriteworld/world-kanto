import { GameMap } from '@Objects';
import KantoCanyonEntranceMap from '../maps/canyon_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCanyonEntrance',
      map: KantoCanyonEntranceMap,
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
