import { GameMap } from '@Objects';
import KantoRockTunnelBF1Map from '../maps/rock_tunnel_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoRockTunnelBF1',
      map: KantoRockTunnelBF1Map,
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
