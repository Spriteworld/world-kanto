import { GameMap } from '@Objects';
import KantoRocketHideoutBF3Map from '../maps/rocket_hideout_bfloor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketHideoutBF3',
      map: KantoRocketHideoutBF3Map,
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
