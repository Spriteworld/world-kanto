import { GameMap } from '@Objects';
import KantoPokemonTowerF3Map from '../maps/pokemon_tower_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF3',
      map: KantoPokemonTowerF3Map,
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
