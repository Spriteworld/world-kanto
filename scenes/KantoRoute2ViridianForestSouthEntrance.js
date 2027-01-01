import { GameMap } from '@Objects';
import KantoRoute2ViridianForestSouthEntranceMap from '../maps/route2_viridian_forest_south_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute2ViridianForestSouthEntrance',
      map: KantoRoute2ViridianForestSouthEntranceMap,
      inside: true,
      rideIn: true,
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
