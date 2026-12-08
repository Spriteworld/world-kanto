import { GameMap } from '@Objects';
import KantoCeruleanCityBikeShopMap from '../maps/cerulean_city_bike_shop.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeruleanCityBikeShop',
      map: KantoCeruleanCityBikeShopMap,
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
