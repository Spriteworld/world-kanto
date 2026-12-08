import { GameMap } from '@Objects';
import KantoPokemonLeagueChampionsRoomMap from '../maps/pokemon_league_champions_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueChampionsRoom',
      map: KantoPokemonLeagueChampionsRoomMap,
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
