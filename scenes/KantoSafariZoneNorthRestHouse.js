import { GameMap } from '@Objects';
import KantoSafariZoneNorthRestHouseMap from '../maps/safari_zone_north_rest_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneNorthRestHouse',
      map: KantoSafariZoneNorthRestHouseMap,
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
