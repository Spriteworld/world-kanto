import { GameMap } from '@Objects';
import KantoCeladonCityGameCornerPrizeRoomMap from '../maps/celadon_city_game_corner_prize_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCeladonCityGameCornerPrizeRoom',
      map: KantoCeladonCityGameCornerPrizeRoomMap,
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
