import { GameMap } from '@Objects';
import KantoSaffronCityCopycatsHouseF1Map from '../maps/saffron_city_copycats_house_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityCopycatsHouseF1',
      map: KantoSaffronCityCopycatsHouseF1Map,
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
