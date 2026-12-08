import { GameMap } from '@Objects';
import KantoPokemonMansionF1Map from '../maps/pokemon_mansion_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonMansionF1',
      map: KantoPokemonMansionF1Map,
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
