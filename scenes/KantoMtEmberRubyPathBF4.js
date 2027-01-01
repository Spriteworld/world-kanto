import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF4Map from '../maps/mt_ember_ruby_path_bfloor4.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF4',
      map: KantoMtEmberRubyPathBF4Map,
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
