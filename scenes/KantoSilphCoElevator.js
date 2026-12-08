import { GameMap } from '@Objects';
import KantoSilphCoElevatorMap from '../maps/silph_co_elevator.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoSilphCoElevator',
      map: KantoSilphCoElevatorMap,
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
