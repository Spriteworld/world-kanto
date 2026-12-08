import { GameMap } from '@Objects';
import KantoRoute2EastBuildingMap from '../maps/route2_east_building.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute2EastBuilding',
      map: KantoRoute2EastBuildingMap,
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
