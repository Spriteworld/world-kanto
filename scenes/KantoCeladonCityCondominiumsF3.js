import { GameMap } from '@Objects';
import KantoCeladonCityCondominiumsF3Map from '../maps/celadon_city_condominiums_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityCondominiumsF3',
      map: KantoCeladonCityCondominiumsF3Map,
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
