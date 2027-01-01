import { GameMap } from '@Objects';
import KantoKindleRoadMap from '../maps/kindle_road.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoKindleRoad',
      map: KantoKindleRoadMap,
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
