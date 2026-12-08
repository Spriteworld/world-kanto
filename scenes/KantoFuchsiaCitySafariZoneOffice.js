import { GameMap } from '@Objects';
import KantoFuchsiaCitySafariZoneOfficeMap from '../maps/fuchsia_city_safari_zone_office.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCitySafariZoneOffice',
      map: KantoFuchsiaCitySafariZoneOfficeMap,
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
