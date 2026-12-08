import { GameMap } from '@Objects';
import KantoRockTunnelF1Map from '../maps/rock_tunnel_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRockTunnelF1',
      map: KantoRockTunnelF1Map,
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
