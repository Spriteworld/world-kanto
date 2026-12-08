import { GameMap } from '@Objects';
import KantoCeladonCityGameCornerMap from '../maps/celadon_city_game_corner.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityGameCorner',
      map: KantoCeladonCityGameCornerMap,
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
