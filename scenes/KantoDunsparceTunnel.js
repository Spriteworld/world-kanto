import { GameMap } from '@Objects';
import KantoDunsparceTunnelMap from '../maps/dunsparce_tunnel.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoDunsparceTunnel',
      map: KantoDunsparceTunnelMap,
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
