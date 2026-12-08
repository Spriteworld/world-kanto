import { GameMap } from '@Objects';
import KantoRocketHideoutElevatorMap from '../maps/rocket_hideout_elevator.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRocketHideoutElevator',
      map: KantoRocketHideoutElevatorMap,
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
