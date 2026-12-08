import { GameMap } from '@Objects';
import KantoVictoryRoadF3Map from '../maps/victory_road_floor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVictoryRoadF3',
      map: KantoVictoryRoadF3Map,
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
