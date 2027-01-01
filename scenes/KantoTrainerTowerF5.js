import { GameMap } from '@Objects';
import KantoTrainerTowerF5Map from '../maps/trainer_tower_floor5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF5',
      map: KantoTrainerTowerF5Map,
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
