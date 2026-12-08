import { GameMap } from '@Objects';
import KantoRocketHideoutBF1Map from '../maps/rocket_hideout_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketHideoutBF1',
      map: KantoRocketHideoutBF1Map,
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
