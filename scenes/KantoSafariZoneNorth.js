import { GameMap } from '@Objects';
import KantoSafariZoneNorthMap from '../maps/safari_zone_north.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneNorth',
      map: KantoSafariZoneNorthMap,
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
