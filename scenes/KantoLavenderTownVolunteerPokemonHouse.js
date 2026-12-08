import { GameMap } from '@Objects';
import KantoLavenderTownVolunteerPokemonHouseMap from '../maps/lavender_town_volunteer_pokemon_house.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoLavenderTownVolunteerPokemonHouse',
      map: KantoLavenderTownVolunteerPokemonHouseMap,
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
