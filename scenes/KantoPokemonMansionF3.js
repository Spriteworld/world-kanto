import { GameMap } from '@Objects';
import KantoPokemonMansionF3Map from '../maps/pokemon_mansion_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonMansionF3',
      map: KantoPokemonMansionF3Map,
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
