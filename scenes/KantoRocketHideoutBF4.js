import { GameMap } from '@Objects';
import KantoRocketHideoutBF4Map from '../maps/rocket_hideout_bfloor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketHideoutBF4',
      map: KantoRocketHideoutBF4Map,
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
