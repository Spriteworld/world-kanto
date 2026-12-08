import { GameMap } from '@Objects';
import KantoCeladonCityCondominiumsF2Map from '../maps/celadon_city_condominiums_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityCondominiumsF2',
      map: KantoCeladonCityCondominiumsF2Map,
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
