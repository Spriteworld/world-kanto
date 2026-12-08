import { GameMap } from '@Objects';
import KantoSafariZoneSecretHouseMap from '../maps/safari_zone_secret_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSafariZoneSecretHouse',
      map: KantoSafariZoneSecretHouseMap,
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
