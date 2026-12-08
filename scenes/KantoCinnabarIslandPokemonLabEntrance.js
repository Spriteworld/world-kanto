import { GameMap } from '@Objects';
import KantoCinnabarIslandPokemonLabEntranceMap from '../maps/cinnabar_island_pokemon_lab_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCinnabarIslandPokemonLabEntrance',
      map: KantoCinnabarIslandPokemonLabEntranceMap,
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
