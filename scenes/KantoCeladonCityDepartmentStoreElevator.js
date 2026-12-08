import { GameMap } from '@Objects';
import KantoCeladonCityDepartmentStoreElevatorMap from '../maps/celadon_city_department_store_elevator.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityDepartmentStoreElevator',
      map: KantoCeladonCityDepartmentStoreElevatorMap,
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
