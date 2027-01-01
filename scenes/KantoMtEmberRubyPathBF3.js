import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF3Map from '../maps/mt_ember_ruby_path_bfloor3.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF3',
      map: KantoMtEmberRubyPathBF3Map,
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
