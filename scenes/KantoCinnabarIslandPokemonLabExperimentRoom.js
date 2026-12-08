import { GameMap } from '@Objects';
import KantoCinnabarIslandPokemonLabExperimentRoomMap from '../maps/cinnabar_island_pokemon_lab_experiment_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCinnabarIslandPokemonLabExperimentRoom',
      map: KantoCinnabarIslandPokemonLabExperimentRoomMap,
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
