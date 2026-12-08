import { GameMap } from '@Objects';
import KantoPokemonLeagueLoreleisRoomMap from '../maps/pokemon_league_loreleis_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueLoreleisRoom',
      map: KantoPokemonLeagueLoreleisRoomMap,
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
