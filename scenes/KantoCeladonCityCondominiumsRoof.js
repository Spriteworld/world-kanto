import { GameMap } from '@Objects';
import KantoCeladonCityCondominiumsRoofMap from '../maps/celadon_city_condominiums_roof.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityCondominiumsRoof',
      map: KantoCeladonCityCondominiumsRoofMap,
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
