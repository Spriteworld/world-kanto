import { GameMap } from '@Objects';
import KantoSaffronCityPokemonTrainerFanClubMap from '../maps/saffron_city_pokemon_trainer_fan_club.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSaffronCityPokemonTrainerFanClub',
      map: KantoSaffronCityPokemonTrainerFanClubMap,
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
