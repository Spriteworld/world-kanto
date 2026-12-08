import { GameMap } from '@Objects';
import KantoPokemonMansionBF1Map from '../maps/pokemon_mansion_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonMansionBF1',
      map: KantoPokemonMansionBF1Map,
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
