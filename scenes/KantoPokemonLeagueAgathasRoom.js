import { GameMap } from '@Objects';
import KantoPokemonLeagueAgathasRoomMap from '../maps/pokemon_league_agathas_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueAgathasRoom',
      map: KantoPokemonLeagueAgathasRoomMap,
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
