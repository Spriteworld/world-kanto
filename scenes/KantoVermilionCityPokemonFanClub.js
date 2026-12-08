import { GameMap } from '@Objects';
import KantoVermilionCityPokemonFanClubMap from '../maps/vermilion_city_pokemon_fan_club.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVermilionCityPokemonFanClub',
      map: KantoVermilionCityPokemonFanClubMap,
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
