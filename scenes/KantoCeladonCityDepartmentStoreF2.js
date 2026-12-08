import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreF2Map from '../maps/celadon_city_department_store_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreF2',
      map: KantoCeladonCityDepartmentStoreF2Map,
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
