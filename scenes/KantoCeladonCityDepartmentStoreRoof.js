import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreRoofMap from '../maps/celadon_city_department_store_roof.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreRoof',
      map: KantoCeladonCityDepartmentStoreRoofMap,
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
