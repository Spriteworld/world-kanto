import { GameMap } from '@Objects';
import KantoRoute5PokemonDayCareMap from '../maps/route5_pokemon_day_care.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute5PokemonDayCare',
      map: KantoRoute5PokemonDayCareMap,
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
