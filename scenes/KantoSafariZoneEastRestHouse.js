import { GameMap } from '@Objects';
import KantoSafariZoneEastRestHouseMap from '../maps/safari_zone_east_rest_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneEastRestHouse',
      map: KantoSafariZoneEastRestHouseMap,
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
