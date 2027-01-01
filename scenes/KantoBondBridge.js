import { GameMap } from '@Objects';
import KantoBondBridgeMap from '../maps/bond_bridge.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoBondBridge',
      map: KantoBondBridgeMap,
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
