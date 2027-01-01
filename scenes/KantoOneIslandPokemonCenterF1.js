import { GameMap } from '@Objects';
import KantoOneIslandPokemonCenterF1Map from '../maps/one_island_pokemon_center_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoOneIslandPokemonCenterF1',
      map: KantoOneIslandPokemonCenterF1Map,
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
