import { GameMap } from '@Objects';
import KantoTrainerTowerF3Map from '../maps/trainer_tower_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF3',
      map: KantoTrainerTowerF3Map,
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
