import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF2Map from '../maps/mt_ember_ruby_path_bfloor2.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF2',
      map: KantoMtEmberRubyPathBF2Map,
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
