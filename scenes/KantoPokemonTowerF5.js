import { GameMap } from '@Objects';
import KantoPokemonTowerF5Map from '../maps/pokemon_tower_floor5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoPokemonTowerF5',
      map: KantoPokemonTowerF5Map,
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
