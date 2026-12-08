import { GameMap } from '@Objects';
import KantoPokemonTowerF2Map from '../maps/pokemon_tower_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF2',
      map: KantoPokemonTowerF2Map,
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
