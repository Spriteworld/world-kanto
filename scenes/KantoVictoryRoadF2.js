import { GameMap } from '@Objects';
import KantoVictoryRoadF2Map from '../maps/victory_road_floor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoVictoryRoadF2',
      map: KantoVictoryRoadF2Map,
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
