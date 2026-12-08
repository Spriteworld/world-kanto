import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreF4Map from '../maps/celadon_city_department_store_floor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreF4',
      map: KantoCeladonCityDepartmentStoreF4Map,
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
