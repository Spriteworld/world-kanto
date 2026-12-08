import { GameMap } from '@Objects';
import KantoViridianCitySchoolMap from '../maps/viridian_city_school.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoViridianCitySchool',
      map: KantoViridianCitySchoolMap,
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
