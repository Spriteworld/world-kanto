import { GameMap } from '@Objects';
import KantoTrainerTowerF1Map from '../maps/trainer_tower_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF1',
      map: KantoTrainerTowerF1Map,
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
