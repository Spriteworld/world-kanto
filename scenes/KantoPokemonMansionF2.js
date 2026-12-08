import { GameMap } from '@Objects';
import KantoPokemonMansionF2Map from '../maps/pokemon_mansion_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonMansionF2',
      map: KantoPokemonMansionF2Map,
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
