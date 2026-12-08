import { GameMap } from '@Objects';
import KantoSafariZoneCenterRestHouseMap from '../maps/safari_zone_center_rest_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneCenterRestHouse',
      map: KantoSafariZoneCenterRestHouseMap,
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
