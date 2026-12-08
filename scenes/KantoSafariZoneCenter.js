import { GameMap } from '@Objects';
import KantoSafariZoneCenterMap from '../maps/safari_zone_center.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneCenter',
      map: KantoSafariZoneCenterMap,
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
