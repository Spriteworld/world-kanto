import { GameMap } from '@Objects';
import KantoTrainerTowerF2Map from '../maps/trainer_tower_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerF2',
      map: KantoTrainerTowerF2Map,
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
