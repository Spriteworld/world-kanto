import { GameMap } from '@Objects';
import KantoPokemonTowerF1Map from '../maps/pokemon_tower_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF1',
      map: KantoPokemonTowerF1Map,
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
