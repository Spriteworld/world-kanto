import { GameMap } from '@Objects';
import KantoSaffronCityMrPsychicsHouseMap from '../maps/saffron_city_mr_psychics_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityMrPsychicsHouse',
      map: KantoSaffronCityMrPsychicsHouseMap,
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
