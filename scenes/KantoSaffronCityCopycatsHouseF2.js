import { GameMap } from '@Objects';
import KantoSaffronCityCopycatsHouseF2Map from '../maps/saffron_city_copycats_house_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityCopycatsHouseF2',
      map: KantoSaffronCityCopycatsHouseF2Map,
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
