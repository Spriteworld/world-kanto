import { GameMap } from '@Objects';
import KantoTrainerTowerF8Map from '../maps/trainer_tower_floor8.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF8',
      map: KantoTrainerTowerF8Map,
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
