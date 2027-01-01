import { GameMap } from '@Objects';
import KantoResortGorgeousMap from '../maps/resort_gorgeous.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoResortGorgeous',
      map: KantoResortGorgeousMap,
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
