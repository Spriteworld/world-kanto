import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreF5Map from '../maps/celadon_city_department_store_floor5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreF5',
      map: KantoCeladonCityDepartmentStoreF5Map,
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
