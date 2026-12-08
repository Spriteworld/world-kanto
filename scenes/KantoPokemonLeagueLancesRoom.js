import { GameMap } from '@Objects';
import KantoPokemonLeagueLancesRoomMap from '../maps/pokemon_league_lances_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueLancesRoom',
      map: KantoPokemonLeagueLancesRoomMap,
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
