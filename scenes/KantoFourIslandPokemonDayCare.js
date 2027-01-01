import { GameMap } from '@Objects';
import KantoFourIslandPokemonDayCareMap from '../maps/four_island_pokemon_day_care.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoFourIslandPokemonDayCare',
      map: KantoFourIslandPokemonDayCareMap,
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
