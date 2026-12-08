import { GameMap } from '@Objects';
import KantoSafariZoneWestRestHouseMap from '../maps/safari_zone_west_rest_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneWestRestHouse',
      map: KantoSafariZoneWestRestHouseMap,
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
