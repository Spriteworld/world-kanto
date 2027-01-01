import { GameMap } from '@Objects';
import KantoTrainerTowerF7Map from '../maps/trainer_tower_floor7.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF7',
      map: KantoTrainerTowerF7Map,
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
