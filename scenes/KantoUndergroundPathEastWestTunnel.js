import { GameMap } from '@Objects';
import KantoUndergroundPathEastWestTunnelMap from '../maps/underground_path_east_west_tunnel.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoUndergroundPathEastWestTunnel',
      map: KantoUndergroundPathEastWestTunnelMap,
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
