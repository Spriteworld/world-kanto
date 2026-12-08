import { GameMap } from '@Objects';
import KantoPokemonTowerF6Map from '../maps/pokemon_tower_floor6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF6',
      map: KantoPokemonTowerF6Map,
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
