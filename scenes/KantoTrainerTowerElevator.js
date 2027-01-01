import { GameMap } from '@Objects';
import KantoTrainerTowerElevatorMap from '../maps/trainer_tower_elevator.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerElevator',
      map: KantoTrainerTowerElevatorMap,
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
