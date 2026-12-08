import { GameMap } from '@Objects';
import KantoUndergroundPathNorthSouthTunnelMap from '../maps/underground_path_north_south_tunnel.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathNorthSouthTunnel',
      map: KantoUndergroundPathNorthSouthTunnelMap,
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
