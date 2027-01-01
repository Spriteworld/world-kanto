import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF1Map from '../maps/mt_ember_ruby_path_bfloor1.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF1',
      map: KantoMtEmberRubyPathBF1Map,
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
