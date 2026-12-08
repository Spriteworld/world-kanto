import { GameMap } from '@Objects';
import KantoFuchsiaCitySafariZoneEntranceMap from '../maps/fuchsia_city_safari_zone_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFuchsiaCitySafariZoneEntrance',
      map: KantoFuchsiaCitySafariZoneEntranceMap,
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
