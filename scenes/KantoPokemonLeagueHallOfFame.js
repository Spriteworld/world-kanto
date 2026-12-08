import { GameMap } from '@Objects';
import KantoPokemonLeagueHallOfFameMap from '../maps/pokemon_league_hall_of_fame.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonLeagueHallOfFame',
      map: KantoPokemonLeagueHallOfFameMap,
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
