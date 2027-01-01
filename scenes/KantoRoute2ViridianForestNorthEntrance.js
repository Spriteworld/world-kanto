import { GameMap } from '@Objects';
import KantoRoute2ViridianForestNorthEntranceMap from '../maps/route2_viridian_forest_north_entrance.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRoute2ViridianForestNorthEntrance',
      map: KantoRoute2ViridianForestNorthEntranceMap,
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
