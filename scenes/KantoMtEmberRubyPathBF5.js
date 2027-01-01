import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF5Map from '../maps/mt_ember_ruby_path_bfloor5.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF5',
      map: KantoMtEmberRubyPathBF5Map,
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
