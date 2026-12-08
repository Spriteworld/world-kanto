import { GameMap } from '@Objects';
import KantoCinnabarIslandPokemonLabLoungeMap from '../maps/cinnabar_island_pokemon_lab_lounge.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCinnabarIslandPokemonLabLounge',
      map: KantoCinnabarIslandPokemonLabLoungeMap,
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
