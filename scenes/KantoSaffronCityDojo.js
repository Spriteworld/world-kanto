import { GameMap } from '@Objects';
import KantoSaffronCityDojoMap from '../maps/saffron_city_dojo.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityDojo',
      map: KantoSaffronCityDojoMap,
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
