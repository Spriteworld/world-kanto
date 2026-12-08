import { GameMap } from '@Objects';
import KantoCinnabarIslandPokemonLabResearchRoomMap from '../maps/cinnabar_island_pokemon_lab_research_room.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoCinnabarIslandPokemonLabResearchRoom',
      map: KantoCinnabarIslandPokemonLabResearchRoomMap,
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
