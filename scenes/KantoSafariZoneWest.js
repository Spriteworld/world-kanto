import { GameMap } from '@Objects';
import KantoSafariZoneWestMap from '../maps/safari_zone_west.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneWest',
      map: KantoSafariZoneWestMap,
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
