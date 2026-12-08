import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreF3Map from '../maps/celadon_city_department_store_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreF3',
      map: KantoCeladonCityDepartmentStoreF3Map,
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
