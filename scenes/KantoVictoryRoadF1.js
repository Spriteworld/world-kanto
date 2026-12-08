import { GameMap } from '@Objects';
import KantoVictoryRoadF1Map from '../maps/victory_road_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVictoryRoadF1',
      map: KantoVictoryRoadF1Map,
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
