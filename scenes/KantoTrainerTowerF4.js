import { GameMap } from '@Objects';
import KantoTrainerTowerF4Map from '../maps/trainer_tower_floor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF4',
      map: KantoTrainerTowerF4Map,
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
