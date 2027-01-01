import { GameMap } from '@Objects';
import KantoTrainerTowerF6Map from '../maps/trainer_tower_floor6.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF6',
      map: KantoTrainerTowerF6Map,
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
