import { GameMap } from '@Objects';
import KantoSafariZoneEastMap from '../maps/safari_zone_east.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneEast',
      map: KantoSafariZoneEastMap,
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
