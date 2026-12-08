import { GameMap } from '@Objects';
import KantoCeladonCityCondominiumsRoofRoomMap from '../maps/celadon_city_condominiums_roof_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityCondominiumsRoofRoom',
      map: KantoCeladonCityCondominiumsRoofRoomMap,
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
