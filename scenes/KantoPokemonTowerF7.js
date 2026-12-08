import { GameMap } from '@Objects';
import KantoPokemonTowerF7Map from '../maps/pokemon_tower_floor7.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF7',
      map: KantoPokemonTowerF7Map,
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
