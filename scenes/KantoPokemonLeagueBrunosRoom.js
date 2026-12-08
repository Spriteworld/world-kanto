import { GameMap } from '@Objects';
import KantoPokemonLeagueBrunosRoomMap from '../maps/pokemon_league_brunos_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueBrunosRoom',
      map: KantoPokemonLeagueBrunosRoomMap,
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
