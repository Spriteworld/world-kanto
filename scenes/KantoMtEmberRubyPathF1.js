import { GameMap } from '@Objects';
import KantoMtEmberRubyPathF1Map from '../maps/mt_ember_ruby_path_floor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathF1',
      map: KantoMtEmberRubyPathF1Map,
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
