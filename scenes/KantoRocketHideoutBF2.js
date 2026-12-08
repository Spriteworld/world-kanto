import { GameMap } from '@Objects';
import KantoRocketHideoutBF2Map from '../maps/rocket_hideout_bfloor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketHideoutBF2',
      map: KantoRocketHideoutBF2Map,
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
