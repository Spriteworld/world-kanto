import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreF1Map from '../maps/celadon_city_department_store_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreF1',
      map: KantoCeladonCityDepartmentStoreF1Map,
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
