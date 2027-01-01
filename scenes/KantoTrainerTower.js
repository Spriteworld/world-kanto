import { GameMap } from '@Objects';
import KantoTrainerTowerMap from '../maps/trainer_tower.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTower',
      map: KantoTrainerTowerMap,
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
