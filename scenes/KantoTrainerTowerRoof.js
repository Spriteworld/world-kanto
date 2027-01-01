import { GameMap } from '@Objects';
import KantoTrainerTowerRoofMap from '../maps/trainer_tower_roof.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoTrainerTowerRoof',
      map: KantoTrainerTowerRoofMap,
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
