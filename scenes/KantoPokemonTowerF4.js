import { GameMap } from '@Objects';
import KantoPokemonTowerF4Map from '../maps/pokemon_tower_floor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF4',
      map: KantoPokemonTowerF4Map,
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
