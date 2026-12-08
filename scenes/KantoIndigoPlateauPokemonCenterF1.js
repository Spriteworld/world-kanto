import { GameMap } from '@Objects';
import KantoIndigoPlateauPokemonCenterF1Map from '../maps/indigo_plateau_pokemon_center_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoIndigoPlateauPokemonCenterF1',
      map: KantoIndigoPlateauPokemonCenterF1Map,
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
