import { GameMap } from '@Objects';
import KantoCeladonCityCondominiumsF1Map from '../maps/celadon_city_condominiums_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityCondominiumsF1',
      map: KantoCeladonCityCondominiumsF1Map,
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
