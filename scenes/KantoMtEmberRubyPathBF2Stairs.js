import { GameMap } from '@Objects';
import KantoMtEmberRubyPathBF2StairsMap from '../maps/mt_ember_ruby_path_bf2_stairs.json';

export default class extends GameMap {
  constructor() {
    super({
      mapName: 'KantoMtEmberRubyPathBF2Stairs',
      map: KantoMtEmberRubyPathBF2StairsMap,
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
